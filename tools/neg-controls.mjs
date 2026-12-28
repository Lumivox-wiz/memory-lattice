// 负向控制：逐个破坏守卫，确认对应测试变红（改 src/lib → 跑 smoke → 还原）
import { readFileSync, writeFileSync, copyFileSync, rmSync, existsSync, readdirSync, statSync, openSync, closeSync } from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '')
// 当前版本从 package.json 动态取 —— 写死版本号的变异点会在每次发版后失配（0.2.11 发布时踩过：CI 2 条无效）
const pkgVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
// README 里声明的数量也动态读 —— 写死的话每次增删守卫/负向控制都要手动同步两处
const readmeText = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
const declaredGuards = Number((/npm test\s+#\s*(\d+)\s*项守卫/.exec(readmeText) || [])[1])
const declaredNeg = Number((/npm run neg[^\n]*?（(\d+) 条）/.exec(readmeText) || [])[1])
const cases = [
  { name: '向量通道失效（sem 恒 0）', file: 'lib/store.js', from: 'const sem = semRaw > SEMANTIC_FLOOR ? Math.min(1, (semRaw - SEMANTIC_FLOOR) / SEMANTIC_SPAN) : 0', to: 'const sem = 0', expect: '向量通道补回' },
  // +2：只去掉夹紧时「能否被抓到」取决于语料统计（sqrt(bm25/qIdfSum) 是否 >1），
  // CI 与本机曾出现不一致 —— 加个偏移让 lex 一定越界，缺陷暴露不靠运气。
  { name: 'lex 不夹紧（融合反而压低字面命中）', file: 'lib/store.js', from: 'const lex = literalOk ? Math.min(1, Math.sqrt(bm25 / qIdfSum)) : 0', to: 'const lex = literalOk ? Math.sqrt(bm25 / qIdfSum) + 2 : 0', expect: '不会压低' },
  { name: '导入失去幂等（不看内容指纹）', file: 'lib/importer.js', from: "if (mode !== 'new' && sigs.has(sig)) { skipped++; continue }", to: 'if (false) { skipped++; continue }', expect: '重复导入幂等' },
  { name: '整库替换不校验确认', file: 'lib/importer.js', from: "if (mode === 'replace' && confirm !== 'REPLACE') return fail(", to: "if (false) return fail(", expect: '需要 confirm' },
  { name: '核心层标记失效', file: 'lib/api.js', from: 'core: isCoreKind(k), days: map[k] ?? null, max: counts[k] ?? null', to: 'core: false, days: map[k] ?? null, max: counts[k] ?? null', expect: '核心层被标记' },
  // 第二轮安全复核（读接口鉴权 / 人格出站 / 退役接口 / 索引阻塞）
  { name: '读接口不校验会话令牌', file: 'lib/api.js', from: 'if (!tokenEquals(presentedToken(req), sessionToken)) {', to: 'if (false) {', expect: '裸请求（无令牌）读 /export 被拒' },
  { name: '人格合成为默认自选 Provider', file: 'lib/api.js', from: 'const wantLlm = st.personaAutoSynth === true && !!provider', to: 'const wantLlm = true', expect: '默认设置下人格合成不出站' },
  { name: '向量索引改回同步阻塞', file: 'lib/vectors.js', from: 'if (!hit) { scheduleBuild(root); return null }', to: 'if (!hit) { return warmIndex(root) }', expect: '冷缓存首查不阻塞' },
  { name: '退役的 audit-mode 影子接口被放回', file: 'lib/api.js', from: "      return json(res, 404, { ok: false, error: 'unknown route: ' + route })", to: "      if (route === '/config/audit-mode' && method === 'POST') { const b = await readBody(req); return json(res, 200, { ok: true, echo: b }) }\n      return json(res, 404, { ok: false, error: 'unknown route: ' + route })", expect: '影子接口已移除' },
  // 第三轮（加密备份 / 增量对齐 / 条数上限）
  { name: '加密退化成明文', file: 'lib/backup.js', from: '  const cipher = createCipheriv(ALG, keyFrom(pass, salt), iv)', to: "  return JSON.stringify(payload) // mutated: 不加密\n  const cipher = createCipheriv(ALG, keyFrom(pass, salt), iv)", expect: '密文里不含明文正文' },
  { name: '增量不同步删除', file: 'lib/importer.js', from: `  // 删除清单仅同源且非 new 模式生效（异源 id 无意义，忽略并提示）\n  out.deleted = 0\n  for (const d of (mode !== 'new' && sameSource) ? parsed.deletions : []) {`, to: `  // 删除清单仅同源且非 new 模式生效（异源 id 无意义，忽略并提示）\n  out.deleted = 0\n  for (const d of []) {`, expect: 'T3.2b 冲突清单与删除冲突守卫' },
  { name: '条数淘汰顺序反过来（先删常用的）', file: 'lib/retention.js', from: 'ORDER BY hits ASC, strength ASC, datetime(updated_at) ASC', to: 'ORDER BY hits DESC, strength ASC, datetime(updated_at) ASC', expect: '优先淘汰 0 命中的最弱项' },
  { name: '增量比较退回裸字符串（时间格式不归一）', file: 'lib/backup.js', from: 'WHERE (datetime(updated_at) >= datetime(?)) OR (deleted_at IS NOT NULL AND datetime(deleted_at) >= datetime(?))', to: 'WHERE (updated_at >= ?) OR (deleted_at IS NOT NULL AND deleted_at >= ?)', expect: 'ISO 时间戳行' },
  // 交付件（开源元数据）
  { name: '权限清单多报凭据', file: 'package.json', from: '"credentials": [],', to: '"credentials": ["*"],', expect: '权限清单不索取凭据' },
  { name: 'LICENSE 留着模板占位符', file: 'LICENSE', from: 'Copyright (c) 2026 澪梦 (Lumivox-wiz)', to: 'Copyright (c) <year> <copyright holders>', expect: 'LICENSE 没有占位符' },
  { name: 'lockfile 缺 resolved（npm ci 不可复现）', file: 'package-lock.json', from: '"resolved": "https://registry.npmjs.org/@deepseek-ai/cordis/-/cordis-4.0.5.tgz",\n      "integrity": "sha512-Sktq5axy0owk9PdnivBRNOJjHEVEibCt0+TDDZcv0+UH2KS1M910fX4kn5y45YFsrpZIi1mJf/1s5VzywMUnyg==",', to: '"integrity": "sha512-Sktq5axy0owk9PdnivBRNOJjHEVEibCt0+TDDZcv0+UH2KS1M910fX4kn5y45YFsrpZIi1mJf/1s5VzywMUnyg==",', expect: 'lockfile 每条都有 resolved' },
  // 第三轮发布前复核（发布清单收窄 / gitignore 隐私模式）
  { name: '发布清单把 src 与整套 tools 放回去', file: 'package.json', from: '"tools/import-export.mjs",', to: '"src",\n    "tools",\n    "tools/import-export.mjs",', expect: '发布清单只含运行件' },
  { name: '.gitignore 丢掉数据库与密钥模式', file: '.gitignore', from: '.env*\n*.pem\n*.key\n*.db\n*.sqlite\n*.wal\n*.shm\n', to: '.env*\n*.pem\n', expect: '.gitignore 盖住隐私文件模式' },
  // 自动定时备份（默认关 / 口令不落盘 / 目录锁库内 / 只清自家文件）
  { name: '备份目录越界不回落（可写穿到库外）', file: 'lib/backup.js', from: "      if (target === base || rel.startsWith('..') || path.isAbsolute(rel)) fail('backup-dir-outside-vault')", to: "      if (false) fail('backup-dir-outside-vault')", expect: '备份目录越界' },
  { name: '口令缺失时静默降级成明文', file: 'lib/backup.js', from: '      return { ok: false, skipped: \'passphrase-missing\', dir: outDir }', to: '      encrypt = false // mutated: 静默降级成明文', expect: 'passphrase-missing' },
  { name: '清理不按前缀过滤（会删掉用户自己的文件）', file: 'lib/backup.js', from: "  const mine = entries.filter((f) => f.startsWith(BACKUP_PREFIX) && f.endsWith('.json'))", to: '  const mine = entries // mutated: 不区分前缀，全当备份删', expect: '清理不动用户的其他文件' },
  { name: '自动备份改成默认开启', file: 'index.js', from: '  backupAuto: z.boolean().default(false),', to: '  backupAuto: z.boolean().default(true),', expect: '自动备份默认关闭' },
  { name: '口令字段塞进配置 schema（落盘）', file: 'index.js', from: '  backupEncrypt: z.boolean().default(false),', to: "  backupEncrypt: z.boolean().default(false),\n  backupPassphrase: z.string().default(''),", expect: '配置 schema 里没有任何口令字段' },
  { name: '自动备份定时器不被清理（泄漏）', file: 'index.js', from: '      clearInterval(patrolTimer)\n      clearInterval(backupTimer)\n      clearInterval(embeddingIndexTimer)', to: '      clearInterval(patrolTimer)\n      clearInterval(embeddingIndexTimer)', expect: '自动备份定时器 unref' },
  // 交付纪律（发布链路 / 文档数量不漂移）
  { name: '工作流 action 退回可移动的 tag', file: '.github/workflows/publish.yml', from: "      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0", to: "      - uses: actions/checkout@v4", expect: '工作流里的 action 都固定到 commit SHA' },
  { name: '发布工作流设了 registry-url（OIDC 被顶掉）', file: '.github/workflows/publish.yml', from: "          node-version: '22'", to: "          node-version: '22'\n          registry-url: 'https://registry.npmjs.org'", expect: '发布工作流不设 registry-url' },
  { name: '发布工作流丢了 id-token: write', file: '.github/workflows/publish.yml', from: '  id-token: write', to: '  id-token: read', expect: '发布工作流声明 id-token' },
  { name: '发布工作流不再校验版本号（tag 可以名不副实）', file: '.github/workflows/publish.yml', from: 'npm pkg get version', to: 'npm pkg get name', expect: '发布工作流校验 tag 与版本号一致' },
  { name: '语义通道静默失效（融合守卫会空转成永远绿）', file: 'lib/vectors.js', from: '  const idx = index || getIndex(root)', to: '  const idx = null', expect: '对比时语义通道确实可用' },
  { name: '只打 tag 不建 Release（市场条目 tarball 会 404）', file: '.github/workflows/publish.yml', from: '          gh release create "$GITHUB_REF_NAME"', to: '          true # mutated: 不建 Release', expect: '发布后建 GitHub Release 并挂 tarball' },
  { name: 'README 安装说明的 tarball 停在旧版本', file: 'README.md', from: `releases/download/v${pkgVersion}/memory-lattice-${pkgVersion}.tgz`, to: 'releases/download/v0.2.2/memory-lattice-0.2.2.tgz', expect: 'README 安装说明的 tarball 版本与 package.json 一致' },
  // 回收站与二次确认（删除必须可回滚 / 必须先问用户）
  { name: '回收站变成终态（删除后恢复不了）', file: 'lib/store.js', from: "  deleted: ['active', 'sleeping', 'pending', 'rejected'],", to: "  deleted: [],", expect: '回收站里的记忆能恢复' },
  // 0.2.13 数据可靠性三修（评审问题 1/2/3）
  { name: '恢复时不还原删除前状态（pending 直接变 active 绕过审核）', file: 'lib/store.js', from: "    const to = ['active', 'sleeping', 'pending', 'rejected'].includes(mem.deleted_from_status)\n      ? mem.deleted_from_status : fallback", to: "    const to = fallback", expect: '回收站恢复回到 pending（不绕过审核）' },
  { name: '删除时不记录原状态', file: 'lib/store.js', from: '    patch.deleted_from_status = mem.status', to: '    patch.deleted_from_status = null', expect: '软删记录删除前状态（pending）' },
  { name: '导入事务取消（失败会留下半截数据）', file: 'lib/importer.js', from: "    db.exec('BEGIN IMMEDIATE')\n    try {", to: "    // mutated: 不开事务，保留 try/catch 以保持语法合法\n    try {", expect: '导入失败后原数据完整（事务回滚）' },
  { name: '/export 又推进备份水位（下载失败会漏备份）', file: 'lib/api.js', from: '        const { payload, stats } = buildPayload(root, { since: q.get(\'since\') || \'\' })\n        return json(res, 200, { ok: true, ...payload, stats })', to: '        const { payload, stats } = buildPayload(root, { since: q.get(\'since\') || \'\' })\n        writeWatermark(root, stats.watermark)\n        return json(res, 200, { ok: true, ...payload, stats })', expect: '/export 是纯读：不推进自动备份水位' },
  // 0.2.14 一致性与兼容性（评审问题 4/5/6/7）
  { name: '/about 变量遮蔽回到暂时性死区', file: 'lib/api.js', from: "        const query = q.get('q') || ''\n        const limit = Number(q.get('limit')) || 5\n        if (!query.trim()) return json(res, 400, { ok: false, error: '缺少查询词' })\n        return json(res, 200, maskDeep({ ok: true, items: about(root, query, { limit }) }))", to: "        const q = q.get('q') || ''\n        if (!q.trim()) return json(res, 400, { ok: false, error: '缺少查询词' })\n        return json(res, 200, { ok: true, items: about(root, q, { limit: 5 }) })", expect: '/about 不再因变量遮蔽触发暂时性死区' },
  { name: 'node 引擎下限退回 >=22（node:sqlite 不兼容）', file: 'package.json', from: `  "engines": {\n    "node": ">=22.13.0",`, to: `  "engines": {\n    "node": ">=22",`, expect: 'node 引擎下限覆盖 node:sqlite 稳定版（>=22.13.0）' },
  { name: '备份计时退回每次启动清零', file: 'index.js', from: '    let lastAutoBackupAt = readBackupStamp()', to: '    let lastAutoBackupAt = 0', expect: '自动备份计时从库里读回（重启不重置）' },
  { name: '备份失败也推进计时（失败分支被去掉）', file: 'index.js', from: '        if (!r.ok) {\n          const why = r.skipped === \'passphrase-missing\'', to: '        if (false) {\n          const why = r.skipped === \'passphrase-missing\'', expect: '自动备份仅在成功后推进计时' },
  { name: '自动召回退回全局单例（跨会话串味）', file: 'index.js', from: ': stateFor(sidKey)', to: ": stateFor('default')", expect: '自动召回状态按会话隔离（Map + sid，非全局单例）' },
  { name: '删除不再二次确认', file: 'src/client.jsx', from: "              if (!window.confirm(t('card.confirmDelete'))) return\n              onAct('delete', m)", to: "              onAct('delete', m)", expect: '删除前有二次确认' },
  { name: '回收站没有恢复入口', file: 'src/client.jsx', from: "            {m.status === 'deleted' && <button onClick={() => onAct('restore', m)}>{t('common.restore')}</button>}\n", to: "", expect: '回收站有恢复入口' },
  { name: '回收站不再是独立选项卡', file: 'src/client.jsx', from: "    ['recycle', tr('tab.recycle'), recycleCount], ['about', tr('tab.about')],\n", to: "    ['about', tr('tab.about')],\n", expect: '回收站是独立选项卡' },
  // 从备份目录导入（跨机同步入口）
  { name: '备份目录读取不再校验文件名（路径穿越可过）', file: 'lib/backup.js', from: "  if (!BACKUP_FILE_RE.test(n)) throw new Error('备份文件名不合法')", to: "  if (false) throw new Error('备份文件名不合法')", expect: '文件名带路径分隔符被拒' },
  { name: '列目录不再只认自家文件', file: 'lib/backup.js', from: "      if (!BACKUP_FILE_RE.test(name)) continue", to: "      if (false) continue", expect: '列目录不认非自家文件' },
  // CHANGELOG 面向使用者：内部术语不许混进来
  { name: 'CHANGELOG 里混入内部测试术语', file: 'CHANGELOG.md', from: '## [0.2.9] - 2026-11-03', to: '## [0.2.9] - 2026-11-03\n\n守卫 285 项，负向控制 39 条。', expect: 'CHANGELOG 没有开发者内部术语' },
  { name: 'CHANGELOG 漏掉当前版本条目', file: 'CHANGELOG.md', from: `## [${pkgVersion}]`, to: `## [${pkgVersion}-rc1]`, expect: 'CHANGELOG 收录了 package.json 的当前版本' },
  { name: 'CHANGELOG 版本顺序倒置', file: 'CHANGELOG.md', from: '## [0.2.8] - 2026-11-03', to: `## [${Number(pkgVersion.split('.')[0]) + 1}.0.0] - 2026-11-03`, expect: 'CHANGELOG 版本条目按新到旧排列' },
  // README 的核心章节与贡献指南（指南要求，门面不能缺件）
  { name: 'README 少了上手示例章节', file: 'README.md', from: '## 上手示例', to: '## 别的标题', expect: 'README 含指南要求的核心章节' },
  { name: 'README 少了获取帮助章节', file: 'README.md', from: '## 获取帮助', to: '## 别的标题', expect: 'README 含指南要求的核心章节' },
  { name: 'README 少了参与贡献章节', file: 'README.md', from: '## 参与贡献', to: '## 别的标题', expect: 'README 含指南要求的核心章节' },
  { name: 'README 守卫数写回旧值', file: 'README.md', from: `${declaredGuards} 项守卫`, to: `${declaredGuards - 59} 项守卫`, expect: 'README 声明的守卫数与实测一致' },
  { name: 'README 负向控制数写回旧值', file: 'README.md', from: `（${declaredNeg} 条）`, to: `（${declaredNeg - 29} 条）`, expect: 'README 声明的负向控制数与实际一致' },
  // 记忆星云优化（类别云团 / 强度决定亮度 / 点击显示具体信息）
  { name: '星云：强度不再决定亮度（星球变回等亮）', file: 'src/starlight.js', from: 'const base = Math.max(0.3, Math.min(1, 0.3 + s * 0.17))', to: 'const base = 0.3', expect: '星云：强度越高星球越亮（亮度由强度决定）' },
  { name: '星云图节点丢掉状态等具体信息字段', file: 'lib/store.js', from: "    strength: Number(r.strength) || 1, tags: parseTags(r.tags), status: r.status,", to: "    strength: Number(r.strength) || 1, tags: parseTags(r.tags),", expect: '星云图节点含完整标题/状态/来源等具体信息字段' },
  // 审核列表按类别分组（分组逻辑在 src/group.js）
  { name: '审核列表退化成单组（类别不分了）', file: 'src/group.js', from: "const k = m.kind || 'unknown'", to: "const k = 'all'", expect: '审核分组：同类记忆聚在同一组' },
  // issue #1：dsh-app 应用壳代理剥掉来源头，面板握手 403 全空
  { name: '回环兜底被去掉（dsh-app 面板又全空）', file: 'lib/api.js', from: '  if (!origin && !fetchSite && isLoopbackHost(hostHeader)) return null', to: '  if (false) return null', expect: '无来源头 + 回环 Host 放行' },
  { name: '回环兜底放宽到带来源头的请求（跨站后门）', file: 'lib/api.js', from: '  if (!origin && !fetchSite && isLoopbackHost(hostHeader)) return null', to: '  if (isLoopbackHost(hostHeader)) return null', expect: 'Sec-Fetch-Site cross-site 不走回环兜底' },
  { name: '面板连接失败又静默成空状态', file: 'src/client.jsx', from: "<span>{tr('error.connFailed', { error: localizeServerError(connError, effectiveLanguage) })}</span>", to: '加载中', expect: '面板连接失败显形' },
  // 0.2.16 生命周期与数据完整性
  { name: '衰减锚点不推进（复利回来）', file: 'lib/store.js', from: "db.prepare('UPDATE memories SET strength = ?, last_decay_at = ?, updated_at = ? WHERE id = ?').run(r.write.strength, r.write.last_decay_at, r.write.updated_at, mem.id)", to: "db.prepare('UPDATE memories SET strength = ?, last_decay_at = ?, updated_at = ? WHERE id = ?').run(r.write.strength, mem.last_decay_at, r.write.updated_at, mem.id)", expect: '连续 sweep 100 轮幂等' },
  { name: '召回 quality 下限退回失败档', file: 'lib/store.js', from: 'const quality = Math.max(3, Math.min(4, 3 + (1 - Math.exp(-days / 7))))', to: 'const quality = Math.max(2, Math.min(4, 2 + 2 * (1 - Math.exp(-days / 7))))', expect: '到期主动召回成功强化不惩罚' },
  { name: '注入又走强化', file: 'index.js', from: 'recordHits(vaultDir(), usedIds)', to: 'reinforceHits(vaultDir(), usedIds)', expect: '注入只记 hits 不强化' },
  { name: '捕获指纹去重失效', file: 'lib/capture.js', from: 'if (fingerprintSeen(root, hash)) {', to: 'if (false) {', expect: '跨会话同内容指纹去重' },
  { name: '异源导入按 id 覆盖', file: 'lib/importer.js', from: "if (mode !== 'new' && !sameSource && own && signature(own) !== sig) conflict++\n    if (mode !== 'new' && sameSource && own) {", to: "if (mode !== 'new' && !sameSource && own && signature(own) !== sig) conflict++\n    if (mode !== 'new' && own) {", expect: '异源导入绝不覆盖本地同ID' },
  { name: '列表不返回 total（截断又静默）', file: 'lib/store.js', from: 'return { items: rows.map((r) => ({ ...r, tags: parseTags(r.tags) })), total, limit: lim, offset: off }', to: 'return { items: rows.map((r) => ({ ...r, tags: parseTags(r.tags) })), limit: lim, offset: off }', expect: '列表分页返回 total' },
  { name: '备份字段又漏锚点/指纹', file: 'lib/backup.js', from: '  last_decay_at, content_hash`', to: '  deleted_at`', expect: '备份载荷含衰减锚点与指纹字段' },
  { name: '强化前不结算衰减', file: 'lib/store.js', from: "  if (mem.layer === 'ltm') mem.strength = decayedStrength(mem, now)", to: '  // mutated: no settle', expect: '主动召回强化前先结算衰减' },
  { name: '捕获游标提前推进', file: 'lib/capture.js', from: '    const prev = getConfig(getDb(root), cursorKey(sessionId)) || \'\'', to: '    const prev = getConfig(getDb(root), cursorKey(sessionId)) || \'\'; setConfig(getDb(root), cursorKey(sessionId), text.slice(0, 20000))', expect: '短增量累计达门槛后一并捕获' },
  { name: '分页 offset 不推进（加载更多重置）', file: 'src/pager.js', from: '      if (!append) offset = 0', to: '      offset = 0', expect: '分页三页连续加载 offset 推进' },
  // DSH 0.3 适配（issue #2）
  { name: 'inject 又丢掉 tools（0.3 工具静默未注册）', file: 'index.js', from: "export const inject = ['systemPrompt', 'settings', 'tools']", to: "export const inject = ['systemPrompt', 'settings']", expect: 'inject 含 tools' },
  { name: 'section 插值又打开（记忆含 {{}} 炸组装）', file: 'index.js', from: '        interpolate: false,', to: '        interpolate: true,', expect: 'section 关闭 {{变量}} 插值' },
  { name: 'API 路由又走宿主 auth（桌面壳代理被挡）', file: 'index.js', from: "          auth: 'anonymous',", to: "          auth: 'required',", expect: 'API 路由显式 anonymous' },
  { name: '0.3 事件角色又按 role 猜（用户误标助手）', file: 'lib/capture.js', from: "if (type === 'user/message' || (type === 'message' && data?.role === 'user')) pushMessage(data, '用户')", to: "if (type === 'user/message' || (type === 'message' && data?.role === 'user')) pushMessage(data)", expect: 'DSH 0.3 事件形状角色不误标' },
  { name: 'engines 又收窄到 <0.4.0-0（0.4 拒绝加载）', file: 'package.json', from: `  "engines": {\n    "node": ">=22.13.0",\n    "dsh": ">=0.1.5-alpha.2 <0.5.0-0"`, to: `  "engines": {\n    "node": ">=22.13.0",\n    "dsh": ">=0.1.5-alpha.2 <0.4.0-0"`, expect: 'engines.dsh 同时覆盖 0.2、0.3 与 0.4' },
  // 0.2.18 缺陷修复
  { name: 'SM-2 ease 公式符号又写反', file: 'lib/ebbinghaus.js', from: 'ease = clamp(ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)), 1.3, 2.8)', to: 'ease = clamp(ease + (0.1 - (5 - q) * 0.08 + (5 - q) * (5 - q) * 0.02), 1.3, 2.8)', expect: 'SM-2 q=3 时 ease 下降' },
  { name: 'STM 过期又按本地时区解析空格 UTC', file: 'lib/ebbinghaus.js', from: 'const created = parseDbTime(mem.created_at, now)', to: "const created = Date.parse(mem.created_at || '') || now", expect: 'STM 47 小时（空格 UTC）仍保持' },
  { name: '自动备份文件名又只到秒', file: 'lib/backup.js', from: "const ms = String(new Date(now).getMilliseconds()).padStart(3, '0')", to: "const ms = '000'", expect: '同刻两次自动备份文件名不同且都在' },
  { name: 'DNS rebinding 回环 Host 闸门又被去掉', file: 'lib/api.js', from: "if (!isLoopbackHost(String(req.headers.host || ''))) {", to: 'if (false) {', expect: 'DNS rebinding：非回环 Host 握手被拒' },
  { name: '导入又覆盖 auditMode', file: 'lib/importer.js', from: "if (k === 'auditMode') continue", to: 'if (false) continue', expect: '导入文件不能改写 auditMode' },
  { name: '保留期限比较又退回裸字符串', file: 'lib/retention.js', from: "    const cutoff = dbStamp(now - rule.days * 86400_000)\n    // datetime() 归一两种时间格式（created_at 是空格 UTC，cutoff 是归一后的空格 UTC）\n    const rows = db.prepare(`SELECT id FROM memories\n                             WHERE kind = ? AND status IN ('active','sleeping') AND deleted_at IS NULL\n                               AND hits = 0 AND datetime(created_at) < datetime(?)`).all(rule.kind, cutoff)", to: "    const cutoff = new Date(now - rule.days * 86400_000).toISOString()\n    const rows = db.prepare(`SELECT id FROM memories\n                             WHERE kind = ? AND status IN ('active','sleeping') AND deleted_at IS NULL\n                               AND hits = 0 AND created_at < ?`).all(rule.kind, cutoff)", expect: '保留期限不提前删除同一天内的条目' },
  // 未修缺陷批次（A/B）
  { name: '星云投影分母下限被去掉', file: 'src/nebula.js', from: 'const denom = Math.max(60, CAM_F + z2 + 420)', to: 'const denom = (CAM_F + z2 + 420)', expect: '星云投影极端深度仍为正半径' },
  { name: '遗忘曲线退回 0-1 满刻度', file: 'src/curve.js', from: 'const maxS = Math.max(2, ...vals)', to: 'const maxS = 2', expect: '遗忘曲线按最大强度定标（强度 5 在画布内）' },
  { name: '前端加载失败又被静默吞掉', file: 'src/client.jsx', from: "  const loadFail = useCallback((d) => {\n    if (!d?.ok) setPaneError(String(d?.error || translate(activeUiLanguage, 'error.unknown')))\n    return !!d?.ok\n  }, [])", to: '  const loadFail = useCallback((d) => !!d?.ok, [])', expect: '前端加载失败显形（loadFail + 错误条 + 重试）' },
  { name: '切回概览不再刷新数据', file: 'src/client.jsx', from: "if (tab === 'overview') { loadOverview(); loadPatrol(); loadWorking(); loadSchedule() }", to: "if (tab === 'overview') { loadPatrol(); loadWorking(); loadSchedule() }", expect: '前端概览刷新与清空后刷新' },
  { name: '星云主 effect 依赖又加回 selectedId', file: 'src/graph3d.jsx', from: '  }, [data])', to: '  }, [data, selectedId])', expect: '星云图主 effect 不再依赖选中/开关' },
  { name: '配置数字校验被去掉', file: 'src/client.jsx', from: "if (raw === '' || !Number.isFinite(n) || n < lo || n > hi) { setNumErr(tr(msgKey)); return }", to: "if (false) { setNumErr(tr(msgKey)); return }", expect: '配置页数字输入保留字符串并校验范围' },
  { name: '弹窗去掉 dialog 语义', file: 'src/client.jsx', from: 'role="dialog" aria-modal="true" aria-label={tr(\'graph.fullAria\')}', to: 'aria-label={tr(\'graph.fullAria\')}', expect: '星云节点列表键盘入口与弹窗无障碍' },
  { name: 'working 去重又漏掉已完成项', file: 'lib/importer.js', from: 'SELECT text, kind, done_at FROM working', to: 'SELECT text, kind FROM working WHERE done_at IS NULL', expect: 'working skip 重复导入不产生重复行' },
  { name: '矛盾检测又只看正文', file: 'lib/patrol.js', from: 'const aNeg = NEG.test(`${a.r.title}\\n${a.r.body}`), bNeg = NEG.test(`${b.r.title}\\n${b.r.body}`)', to: 'const aNeg = NEG.test(a.r.body), bNeg = NEG.test(b.r.body)', expect: '矛盾检测把标题里的否定词算进去' },
  { name: 'db.js 又放回第二份状态机', file: 'lib/db.js', from: 'export function initialStatus', to: 'export const STATUS_TRANSITIONS = {}\nexport function initialStatus', expect: 'STATUS_TRANSITIONS 只保留 store 一份真源' },
  { name: 'normalizePayload 早退字段又缺失', file: 'lib/importer.js', from: "    working: [], personaExclusions: [], config: {}, libraryId: '', issues: [], truncated: false,", to: '    issues: [], truncated: false,', expect: 'normalizePayload 失败结果仍带全部字段' },
  { name: 'recordHits 又不推进 updated_at', file: 'lib/store.js', from: `const upd = db.prepare("UPDATE memories SET hits = hits + 1, updated_at = datetime('now') WHERE id = ?")`, to: `const upd = db.prepare('UPDATE memories SET hits = hits + 1 WHERE id = ?')`, expect: '命中数变化会进入增量备份' },
  { name: '衰减写回又不推进 updated_at', file: 'lib/store.js', from: "db.prepare('UPDATE memories SET strength = ?, last_decay_at = ?, updated_at = ? WHERE id = ?').run(r.write.strength, r.write.last_decay_at, r.write.updated_at, mem.id)", to: "db.prepare('UPDATE memories SET strength = ?, last_decay_at = ? WHERE id = ?').run(r.write.strength, r.write.last_decay_at, mem.id)", expect: '衰减写回会进入增量备份' },
  { name: '捕获游标又按 80 字符截断', file: 'lib/capture.js', from: "  return `capture_cursor:${createHash('sha256').update(String(sessionId)).digest('hex').slice(0, 32)}`", to: '  return `capture_cursor:${String(sessionId).slice(0, 80)}`', expect: '捕获游标键不因 80 字符截断碰撞' },
  { name: '游标过期清理被去掉', file: 'index.js', from: "try { pruneCaptureCursors(vaultDir()) } catch { /* 游标清理失败无妨 */ }", to: "try { } catch { /* 游标清理失败无妨 */ }", expect: '捕获游标清理接入定时任务' },
  { name: '向量索引又提前改签名', file: 'lib/vectors.js', from: '      if (sig !== hit.sig) scheduleBuild(root)', to: '      if (sig !== hit.sig) { hit.sig = sig; scheduleBuild(root) }', expect: '向量索引重建失败可重试且 clear 清 waiters' },
  { name: '多会话又回退到最近活跃会话', file: 'index.js', from: 'if (activeSessions.size === 1) return activeSessions.values().next().value', to: 'if (activeSessions.size >= 1) return activeSessions.values().next().value', expect: '自动召回多会话不回退最近活跃会话' },
  { name: 'sweep 清理又用 clearInterval', file: 'index.js', from: '      stopped = true\n      clearTimeout(sweepTimer)', to: '      stopped = true\n      clearInterval(sweepTimer)', expect: 'sweep 定时器动态读取间隔' },
  { name: '手动备份产出即推进水位', file: 'lib/api.js', from: '        rememberPending(stats.watermark)', to: '        rememberPending(stats.watermark); writeWatermark(root, stats.watermark)', expect: '手动备份产出后水位不推进（等下载确认）' },
  { name: '备份确认接口不写水位', file: 'lib/api.js', from: '        writeWatermark(root, wm)\n        pendingBackupWatermarks.delete(wm)', to: '        pendingBackupWatermarks.delete(wm)', expect: '备份确认后才推进水位' },
  { name: 'CLI 忽略环境变量口令', file: 'tools/import-export.mjs', from: "const passphraseFromEnv = () => String(process.env[BACKUP_PASS_ENV] || '').trim()", to: "const passphraseFromEnv = () => ''", expect: 'CLI 导出走统一载荷并支持加密' },
  // 0.2.19 UI/UX
  { name: '深色信息卡 chip 样式又泄漏到全局', file: 'src/client.jsx', from: '.ml-node-card .ml-chip {', to: '.ml-chip {', expect: '浅色状态 chip 不再被深色信息卡样式覆盖' },
  { name: '曲线图例又塞回 SVG 里造成重叠', file: 'src/client.jsx', from: '<div className="ml-curve-legend" aria-hidden="true">', to: '<div className="ml-curve-legend" aria-hidden="true"><span>纵轴：平均强度</span>', expect: '遗忘曲线图例移到图外且坐标标注不重叠' },
  { name: '配置页又退回单列无分区', file: 'src/client.jsx', from: '<div className="ml-pane ml-config">', to: '<div className="ml-pane">', expect: '配置页分区双列布局且无裸 Markdown 标记' },
  { name: '工作记忆行又退回重复前缀', file: 'src/client.jsx', from: "<em className=\"ml-chip\">{w.kind === 'promise' ? tr('working.promise') : tr('working.todo')}</em>", to: "<em>{w.kind === 'promise' ? '答应过' : '待办'}：</em>", expect: '工作记忆行用类别 chip 而不是重复前缀' },
  { name: '回收站卡片又整卡降透明度', file: 'src/client.jsx', from: '.ml-card[data-status=deleted] { border-left: 3px solid var(--ml-text-2); }', to: '.ml-card[data-status=deleted] { opacity: .4; }', expect: '沉睡/驳回/回收站卡片只淡化标题不淡化操作' },
  { name: '全局 border-box 被去掉', file: 'src/client.jsx', from: '.ml-root, .ml-root *, .ml-root *::before, .ml-root *::after { box-sizing: border-box; }', to: '.ml-root { box-sizing: content-box; }', expect: '面板全局 border-box 防止宽元素撑出横向滚动条' },
  { name: '概览统计卡不再可点击跳转', file: 'src/client.jsx', from: '<button type="button" className="ml-stat ml-stat-btn" title={tr(\'stats.pendingTitle\')} onClick={() => setTab(\'review\')}>', to: '<button type="button" className="ml-stat" title={tr(\'stats.pendingTitle\')} onClick={() => setTab(\'review\')}>', expect: '概览统计卡可点击跳转到对应列表/审核' },
  // 审核页筛选/排序
  { name: '列表默认排序被反转', file: 'lib/store.js', from: "  updated_desc: 'datetime(updated_at) DESC, id DESC',", to: "  updated_desc: 'datetime(updated_at) ASC, id ASC',", expect: '列表默认按最近更新排序' },
  { name: '列表排序参数被忽略', file: 'lib/store.js', from: 'const orderSql = LIST_SORT_SQL[sort] || LIST_SORT_SQL.updated_desc', to: 'const orderSql = LIST_SORT_SQL.updated_desc', expect: '审核列表按创建/更新时间排序' },
  { name: '提交时间范围筛选被忽略', file: 'lib/store.js', from: 'if (Number.isFinite(sinceMs)) {', to: 'if (false) {', expect: '审核列表按提交时间范围筛选（since）' },
  { name: '列表接口不传排序参数', file: 'lib/api.js', from: "sort: q.get('sort') || 'updated_desc',", to: "sort: 'updated_desc',", expect: '列表接口透传排序与时间范围参数' },
  { name: '列表接口不传时间范围', file: 'lib/api.js', from: "since: q.get('since') || '', limit:", to: "since: '', limit:", expect: '列表接口透传排序与时间范围参数' },
  { name: '审核页去掉排序控件', file: 'src/client.jsx', from: "<select aria-label={tr('filter.sortAria')} value={reviewFilter.sort} onChange={(e) => {", to: "<select aria-label=\"排序\" value={reviewFilter.sort} onChange={(e) => {", expect: '审核页筛选支持排序/时间范围/全部来源/分组切换' },
  { name: '清除筛选不再重置排序', file: 'src/client.jsx', from: "setReviewFilter({ layer: '', kind: '', q: '', source: '', sort: 'updated_desc', range: '' })", to: "setReviewFilter({ layer: '', kind: '', q: '', source: '' })", expect: '审核页搜索防抖且清除筛选重置全部条件' },
  { name: '审核搜索防抖被去掉', file: 'src/client.jsx', from: 'const q = qDraft.trim()\n      setReviewFilter((f) => (f.q === q ? f : { ...f, q }))', to: 'setReviewFilter((f) => ({ ...f, q: qDraft }))', expect: '审核页搜索防抖且清除筛选重置全部条件' },
  // 0.2.19 追加：搜索转义 / 列表筛选 / 备份健壮性 / 无障碍
  { name: '搜索通配符又未转义', file: 'lib/store.js', from: `    where.push("(title LIKE ? ESCAPE '\\\\' OR body LIKE ? ESCAPE '\\\\')")`, to: `    where.push('(title LIKE ? OR body LIKE ?)')`, expect: '搜索把 % _ \\ 当字面字符匹配' },
  { name: '记忆列表排序控件被去掉', file: 'src/client.jsx', from: "<select aria-label={tr('filter.sortAria')} value={filter.sort} onChange={(e) => setFilter({ ...filter, sort: e.target.value })}>", to: '<select aria-label="排序" value={filter.sort} onChange={(e) => setFilter({ ...filter, sort: e.target.value })}>', expect: '记忆列表筛选支持排序/防抖/清除' },
  { name: '记忆列表搜索防抖被去掉', file: 'src/client.jsx', from: '      const q = listQDraft.trim()\n      setFilter((f) => (f.q === q ? f : { ...f, q }))', to: '      setFilter((f) => ({ ...f, q: listQDraft }))', expect: '记忆列表筛选支持排序/防抖/清除' },
  { name: '非法 since 直接抛错', file: 'lib/backup.js', from: "    try { sinceStamp = dbStamp(since) } catch { sinceStamp = '' }", to: '    try { sinceStamp = dbStamp(since) } catch (e) { throw e }', expect: '非法 since 不崩溃且回退全量' },
  { name: '旧备份确认又回退水位', file: 'lib/api.js', from: '        if (Number.isFinite(curMs) && Number.isFinite(wmMs) && wmMs <= curMs) {', to: '        if (false) {', expect: '旧备份确认不回退已前进的水位' },
  { name: '备份下载不再挂载锚点', file: 'src/client.jsx', from: '    document.body.appendChild(a)\n    a.click()\n    a.remove()', to: '    a.click()', expect: '备份下载锚点挂到 DOM 并回收' },
  { name: 'toast 去掉无障碍状态语义', file: 'src/client.jsx', from: '<div className="ml-toast" role="status" aria-live="polite">{toast}</div>', to: '<div className="ml-toast">{toast}</div>', expect: '提示与错误横幅具备无障碍状态语义' },
  { name: '关于页接口被拿掉', file: 'lib/api.js', from: "      if (route === '/plugin-info') {", to: "      if (route === '/plugin-info-off') {", expect: '关于页接口返回版本与插件信息' },
  { name: '关于页不再是独立选项卡', file: 'src/client.jsx', from: "    ['recycle', tr('tab.recycle'), recycleCount], ['about', tr('tab.about')],\n", to: "    ['recycle', tr('tab.recycle'), recycleCount],\n", expect: '关于页是独立选项卡并展示版本/隐私/数据位置' },
  // 备份 / 导出优化
  { name: '自动备份设置表单被去掉', file: 'src/client.jsx', from: '    backupAuto: s.backupAuto === true,', to: '    backupAuto: false,', expect: '自动备份配置在面板可编辑' },
  { name: '导出文件名不按实际模式', file: 'src/client.jsx', from: "    const actualMode = r.stats?.mode === 'incremental' ? 'delta' : 'full'", to: '    const actualMode = mode', expect: '备份导出按实际模式命名并带时间戳' },
  { name: '自动备份后不刷新状态', file: 'src/client.jsx', from: '    if (r.ok) await loadStatus()', to: '    if (r.ok) setWatermark(r.watermark)', expect: '备份面板可刷新状态并展示目录备份文件' },
  { name: '导入后旧备份确认仍可写水位', file: 'lib/api.js', from: "          pendingBackupWatermarks.clear()\n          log('ui', 'import'", to: "          log('ui', 'import'", expect: '导入后旧备份确认失效（水位不倒退）' },
  // 回收站彻底删除
  { name: '非回收站条目也能彻底删除', file: 'lib/store.js', from: "  if (row.status !== 'deleted') return { ok: false, error: '只能彻底删除回收站里的记忆，请先移到回收站' }", to: '  if (false) return { ok: false, error: \'只能彻底删除回收站里的记忆，请先移到回收站\' }', expect: '彻底删除只允许回收站条目' },
  { name: '彻底删除不清理关联记录', file: 'lib/store.js', from: "    db.prepare('DELETE FROM review_log WHERE memory_id = ?').run(n)\n    db.prepare('DELETE FROM persona_exclusions WHERE memory_id = ?').run(n)", to: '', expect: '彻底删除移除条目并清理关联记录' },
  { name: '清空回收站不校验确认', file: 'lib/api.js', from: "          if (String(body.confirm || '') !== 'PURGE') {", to: '          if (false) {', expect: '清空回收站只删除回收站条目且需要确认' },
  { name: '回收站入口去掉彻底删除按钮', file: 'src/client.jsx', from: 'onPurge={purgeOne}', to: 'onPurge={null}', expect: '回收站提供彻底删除与清空入口' },
  // 星云视觉优化
  { name: '跨簇斥力重新参与排布', file: 'src/graph3d.jsx', from: "            if (clusterOf.get(a.kind) !== clusterOf.get(b.kind)) continue\n            let dx = a.x - b.x", to: "            if (false) continue\n            let dx = a.x - b.x", expect: '星云布局按类别分簇且跨簇斥力/拉力不参与排布' },
  { name: '星云默认标签不再取最强节点', file: 'src/graph3d.jsx', from: "      const topLabels = new Set([...proj].sort((a, b) => (Number(b.n.strength) || 0) - (Number(a.n.strength) || 0)).slice(0, 6).map((p) => p.n.id))", to: '      const topLabels = new Set([])', expect: '星云分层云团/星幕/悬停高亮与默认标签取最强节点' },
  { name: '重置视角按钮失效', file: 'src/client.jsx', from: 'onClick={() => setGraphReset((n) => n + 1)}', to: 'onClick={() => {}}', expect: '星云自动适配画布并可重置视角' },
  // Harness 实测建议（脱敏 / 折叠 / 注入去重 / 管理工具 / 生命周期）
  { name: '脱敏函数直接返回原文', file: 'lib/safety.js', from: '  let count = 0\n  if (!s) return { text: s, count: 0 }', to: '  return { text: s, count: 0 }\n  let count = 0', expect: '敏感信息脱敏：键值/Bearer/前缀/引号空格/短值/中文说法打码且不误伤提交号' },
  { name: '写库前不再脱敏', file: 'lib/store.js', from: 'const tRed = redactSensitive(title), bRed = redactSensitive(body)', to: 'const tRed = { text: title, count: 0 }, bRed = { text: body, count: 0 }', expect: '写入/导入/召回默认脱敏（旧库原文也在召回输出打码）' },
  { name: '召回元数据缺时间字段', file: 'index.js', from: ' · 创建 ${day(h.created_at)} · 更新 ${day(h.updated_at)}`', to: '`', expect: '召回条目补全 id/层级/类型/强度/时间/命中原因' },
  { name: '召回不再折叠重复条目', file: 'index.js', from: 'const folded = foldSimilarHits(hits, 0.85)', to: 'const folded = hits.map((h) => ({ ...h, _foldedIds: [] }))', expect: '召回折叠内容相近的重复条目并说明折叠' },
  { name: 'memory_write 不再对 STM 去重', file: 'index.js', from: 'dedupStm: true,', to: 'dedupStm: false,', expect: '写入回执含 id/层级/状态/去重/敏感信息/审核/生命周期，STM 重复写入被折叠' },
  { name: '自动注入不再用证据分门槛', file: 'index.js', from: 'minEvidence: minScore,', to: 'minEvidence: 0,', expect: '自动注入门槛按证据分过滤并收紧语义阈值' },
  { name: '待审工具改名（管理入口缺失）', file: 'index.js', from: "name: 'memory_pending',", to: "name: 'memory_list',", expect: '管理工具：待审只读不含正文，更新退回待审，遗忘进回收站，晋升仍待审，无批准入口' },
  { name: '生命周期边界提示被删', file: 'index.js', from: "'6. 生命周期边界：待审 LTM 不受 48h 过期与遗忘衰减影响，", to: "'6. 生命周期边界：", expect: '生命周期边界显式写进提示：待审 LTM 不受 48h 影响，STM 命中到期才晋升，pending STM 仍被清扫' },
  { name: '自动注入会话内不再过滤已注入 ID', file: 'index.js', from: 'const fresh = rawHits.filter((h) => !st.injected.has(h.id))', to: 'const fresh = rawHits', expect: '自动注入按会话记录已注入 ID（含被折叠条目），新出现的相似条目仍可注入，并打码/带元数据' },
  // 复查意见：STM 编辑 / 注入先滤后折 / 旧库迁移与 API 脱敏 / 召回多取再折
  { name: '编辑短期记忆也退回待审', file: 'lib/store.js', from: "    if (mem.status !== 'pending' && mem.layer === 'ltm') patch.status = 'pending'", to: "    if (mem.status !== 'pending') patch.status = 'pending'", expect: 'STM 编辑保持原状态、无变化编辑不退回待审、旧标签空白格式不误判、LTM 内容变更才退回待审' },
  { name: '旧库脱敏迁移未执行', file: 'lib/db.js', from: '  scrubLegacySecrets(db, root)', to: '  // scrubLegacySecrets(db, root)', expect: '旧库启动迁移脱敏（记忆/工作/人格/日志/游标/旧报告）' },
  { name: '列表接口不再兜底打码', file: 'lib/api.js', from: 'return json(res, 200, maskDeep({ ok: true, ...page }))', to: 'return json(res, 200, { ok: true, ...page })', expect: 'API / 备份导出 / 夜巡对旧明文兜底打码' },
  { name: '召回折叠前不再多取候选', file: 'index.js', from: "layers: ['ltm', 'stm'], limit: fetchLimit, minScore", to: "layers: ['ltm', 'stm'], limit, minScore", expect: '召回折叠前多取候选，折叠后仍凑满 limit' },
  // 重启后复查：折叠 id 入注入集合 / 标签规范化比较 / 迁移失败不置标记 / 驳回 STM 不晋升
  { name: '被折叠条目未记入已注入集合', file: 'index.js', from: 'for (const id of [...usedIds, ...seenIds]) {', to: 'for (const id of usedIds) {', expect: '自动注入按会话记录已注入 ID（含被折叠条目），新出现的相似条目仍可注入，并打码/带元数据' },
  { name: '标签比较退回原始 JSON 字符串', file: 'lib/store.js', from: 'const tagsSame = patch.tags === undefined || JSON.stringify(parseTags(mem.tags)) === patch.tags', to: 'const tagsSame = patch.tags === undefined || mem.tags === patch.tags', expect: 'STM 编辑保持原状态、无变化编辑不退回待审、旧标签空白格式不误判、LTM 内容变更才退回待审' },
  { name: '迁移子步骤失败仍置完成标记', file: 'lib/db.js', from: '    if (failed) return', to: '    if (false) return', expect: '迁移子步骤失败不置完成标记，下次打开重试剩余部分' },
  { name: '已驳回 STM 也能被晋升复活', file: 'lib/store.js', from: "  if (mem.status !== 'active') return { ok: false, error: '只有生效中的短期记忆可以晋升（已驳回/沉睡记录不能直接复活）' }", to: "  if (false) return { ok: false, error: '只有生效中的短期记忆可以晋升（已驳回/沉睡记录不能直接复活）' }", expect: '被驳回的 STM 不能被手动晋升复活' },
  // G2-1 审核页交互效率
  { name: '审核卡片不再出现折叠态快捷操作', file: 'src/client.jsx', from: "const showQuick = quickReview && !open && m.status === 'pending'", to: 'const showQuick = false', expect: '记忆卡片有展开指示，审核折叠态可快捷通过/驳回' },
  { name: '审核分类分组无法折叠', file: 'src/client.jsx', from: '{!collapsed && items.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview reviewSelectable selected={reviewSelected.includes(m.id)} onToggleSelect={toggleReviewSelect} />)}', to: '{items.map((m) => <MemoryCard key={m.id} m={m} onAct={act} quickReview reviewSelectable selected={reviewSelected.includes(m.id)} onToggleSelect={toggleReviewSelect} />)}', expect: '审核分类分组可折叠并显示各组待审数量' },
  // G2-2 配置页交互优化
  { name: '切换标签绕过配置未保存确认', file: 'src/client.jsx', from: 'onClick={() => switchTab(id)}', to: 'onClick={() => setTab(id)}', expect: '配置页 Dirty State、重置入口与离开确认' },
  { name: '清空记忆库只确认一次', file: 'src/client.jsx', from: "            if (!window.confirm(tr('config.wipeConfirm2'))) return", to: '            if (false) return', expect: '危险操作区独立且清空记忆库需二次确认' },
  { name: '配置分区折叠不隐藏内容', file: 'src/client.jsx', from: 'hidden={!!collapsedSections.capture}', to: 'hidden={false}', expect: '五个配置分区可独立折叠' },
  // G2-3 Quiet Intelligence 视觉规范
  { name: '圆角令牌退回不一致的硬编码', file: 'src/client.jsx', from: '  --ml-radius-lg: 10px;', to: '  --ml-radius-lg: 22px;', expect: 'Quiet 视觉令牌统一圆角/间距/语义色并去除装饰性玻璃' },
  { name: '暗色主题回退被去掉', file: 'src/client.jsx', from: '@media (prefers-color-scheme: dark) {', to: '@media (prefers-color-scheme: light) {', expect: '亮暗主题语义色回退与按钮/焦点状态统一' },
  { name: '顶部导航数量徽标被去掉', file: 'src/client.jsx', from: '{label}{count ? <span className="ml-tab-count">{count}</span> : null}', to: '{label}', expect: '顶部导航使用独立数量徽标与 ARIA 选中态' },
  // G2-4 概览页工作台
  { name: '到期指标退回可点击样式', file: 'src/client.jsx', from: '<div className="ml-stat ml-stat-static" title={tr(\'stats.dueTitle\')}>', to: '<div className="ml-stat" title={tr(\'stats.dueTitle\')}>', expect: '概览统计卡信息层级与可操作入口' },
  { name: '强度分布退回旧条形列表', file: 'src/client.jsx', from: 'className="ml-strength-bar" role="img"', to: 'className="ml-bars" role="img"', expect: '概览强度分布以构成条与三段汇总呈现' },
  { name: '概览宽屏网格不再双栏回落', file: 'src/client.jsx', from: '@media (max-width: 900px) {\n  .ml-overview-grid { grid-template-columns: 1fr; }', to: '@media (max-width: 90px) {\n  .ml-overview-grid { grid-template-columns: 1fr; }', expect: '概览双栏网格、曲线空态与夜巡/待办层级' },
  // G2-5 记忆页体验
  { name: '展开卡片不再占满整行', file: 'src/client.jsx', from: '.ml-list-grid .ml-card[data-open="1"] { grid-column: 1 / -1;', to: '.ml-list-grid .ml-card[data-open="1"] { grid-column: auto;', expect: '记忆页卡片使用双栏网格且展开占整行' },
  { name: '共用卡片默认被改成详细布局', file: 'src/client.jsx', from: 'quickReview = false, detailed = false, reviewSelectable = false', to: 'quickReview = false, detailed = true, reviewSelectable = false', expect: '记忆页详细元信息与共用卡片默认紧凑布局' },
  { name: '分页又退回已截断提示', file: 'src/client.jsx', from: "tr('list.shown'", to: "tr('list.shownLegacy'", expect: '记忆页工具条整合与加载/空态/分页体验' },
  // G2-6 人格页与云图页体验
  { name: '人格时间线选中反馈消失', file: 'src/client.jsx', from: 'const selected = persona.viewing?.id === s.id', to: 'const selected = false', expect: '人格页双栏层级与时间线选中/变化反馈' },
  { name: '人格页读取不再显示加载态', file: 'src/client.jsx', from: 'setPersonaLoading(true)', to: 'setPersonaLoading(false)', expect: '人格页加载/空态与证据/排除交互保留' },
  { name: '云图加载态被跳过', file: 'src/client.jsx', from: '{graphLoading && !graphData ? (', to: '{false && graphLoading && !graphData ? (', expect: '云图深空状态/外围图例与节点信息交互' },
  // G2-7 全站一致性收尾
  { name: '页头标题字号规范被改坏', file: 'src/client.jsx', from: '.ml-page-title b { font-size: 15px; font-weight: 600; color: var(--ml-text); }', to: '.ml-page-title b { font-size: 11px; font-weight: 400; color: var(--ml-text); }', expect: '全站统一页头标题与主按钮状态' },
  { name: '空态分页退回已截断提示', file: 'src/client.jsx', from: "tr('review.shown'", to: "tr('review.shownLegacy'", expect: '空态与分页跨页统一' },
  { name: '版本标签对比度退回旧色', file: 'src/client.jsx', from: 'color: color-mix(in srgb, var(--ml-accent) 60%, var(--ml-text));\n  background: var(--ml-accent-soft);', to: 'color: var(--ml-accent-text);\n  background: var(--ml-accent-soft-strong);', expect: '亮暗对比与弹窗外框盒模型一致' },
  // G3-1 国际化基础设施
  { name: '语言字典英文翻译条目被改', file: 'src/i18n.js', from: "'language.label': 'Interface language',", to: "'language.label': 'Language',", expect: '国际化字典完整、翻译入口与宿主语言提取' },
  { name: '语言识别优先级被宿主覆盖', file: 'src/i18n.js', from: "if (pref !== 'auto') return pref", to: "if (pref !== 'auto') return normalizeLanguageTag(hostLanguage) || DEFAULT_LANGUAGE", expect: '语言识别优先级：手动选择 > DSH 宿主语言 > 简体中文回退' },
  { name: '未知宿主语言不再回退中文', file: 'src/i18n.js', from: 'return normalizeLanguageTag(hostLanguage) || DEFAULT_LANGUAGE', to: "return normalizeLanguageTag(hostLanguage) || 'en'", expect: '语言识别优先级：手动选择 > DSH 宿主语言 > 简体中文回退' },
  { name: '界面语言配置默认值被改', file: 'index.js', from: "uiLang: z.union([z.const('auto'), z.const('zh-CN'), z.const('en')]).default('auto'),", to: "uiLang: z.union([z.const('auto'), z.const('zh-CN'), z.const('en')]).default('en'),", expect: '界面语言进入插件设置 schema 并经 /config 持久化' },
  { name: '语言选择不再写入宿主设置', file: 'src/client.jsx', from: 'body: { patch: { uiLang: next } }', to: 'body: { patch: {} }', expect: '设置页语言选择器接入轻量字典、宿主 locale 与即时持久化' },
  // G3-2 全站文案迁移
  { name: '界面文案退回硬编码中文', file: 'src/client.jsx', from: "<b>{tr('overview.title')}</b>", to: '<b>概览</b>', expect: '全站文案接入统一字典且无硬编码中文界面文案' },
  { name: '时间戳格式化不再按语言', file: 'src/client.jsx', from: 'const fmtStamp = (v, lang = DEFAULT_LANGUAGE) => {', to: 'const fmtStamp = (v) => {', expect: '日期与数字按当前语言格式化' },
  { name: '后端错误提示不再本地化', file: 'src/i18n.js', from: "  '记忆不存在': 'Memory not found',", to: "  '记忆不存在': '记忆不存在',", expect: '动态错误与后端提示本地化' },
  // G3-3 窄屏与英文长文案布局适配
  { name: '窄屏配置网格退回固定最小宽度', file: 'src/client.jsx', from: '.ml-config .ml-cfg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));', to: '.ml-config .ml-cfg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));', expect: '窄屏与英文长文案布局适配' },
  // T1.1 Embedding 抽象层
  { name: 'embedding 开关改成默认开启', file: 'index.js', from: '  embeddingEnabled: z.boolean().default(false),', to: '  embeddingEnabled: z.boolean().default(true),', expect: 'Embedding 配置默认关闭且 provider/model/path 为空串' },
  { name: 'embedding 关闭分支被跳过', file: 'lib/embeddings.js', from: "  if (!norm.enabled) return make('disabled', 'disabled')", to: "  if (false) return make('disabled', 'disabled')", expect: 'Embedding 默认关闭时不调用 loadProvider 且返回 disabled' },
  { name: 'embedding 缺 provider 不提前回退', file: 'lib/embeddings.js', from: "  if (!norm.provider) return make('unavailable', 'missing-provider')", to: "  if (false) return make('unavailable', 'missing-provider')", expect: 'Embedding 缺 provider/modelPath 与 loader 失败/抛错安全回退' },
  { name: 'embedding 向量维度校验被去掉', file: 'lib/embeddings.js', from: "    if (row.length !== dim) return 'vector-dim-mismatch'", to: "    if (false) return 'vector-dim-mismatch'", expect: 'Embedding 注入假 provider 时 ready、维度校验与超时/非法向量回退' },
  { name: 'embedding 空 texts 仍调用 provider', file: 'lib/embeddings.js', from: "      if (texts.length === 0) return { ok: true, vectors: [] }", to: "      if (false) return { ok: true, vectors: [] }", expect: 'Embedding 空 texts 不调用 provider 且快速返回空向量' },
  // T1.2 向量表迁移与增量索引
  { name: 'memory_vectors 外键级联被移除', file: 'lib/db.js', from: 'memory_id INTEGER PRIMARY KEY REFERENCES memories(id) ON DELETE CASCADE,', to: 'memory_id INTEGER PRIMARY KEY REFERENCES memories(id),', expect: '旧库自动建表且已有记忆保留' },
  { name: '增量索引每次都重算（跳过逻辑失效）', file: 'lib/embed-index.js', from: 'if (row && String(row.model) === model && Number(row.dim) === dim && String(row.content_hash) === sourceHash(mem)) {', to: 'if (false) {', expect: '首次索引成功与二次无变化跳过' },
  { name: '模型切换时旧 model 不清除（rows 残留旧模型）', file: 'lib/embed-index.js', from: 'model = excluded.model,', to: 'model = model,', expect: '模型/dim 切换清旧重建' },
  { name: '索引失败也返回 ok:true', file: 'lib/embed-index.js', from: '    ok: false,\n    status,', to: '    ok: true,\n    status,', expect: 'embed 失败/非法向量/异常保留旧向量且无半写' },
  { name: '索引范围把 rejected 也算进去', file: 'lib/embed-index.js', from: "const INDEXABLE_WHERE = `deleted_at IS NULL AND status IN ('active','pending','sleeping')`", to: "const INDEXABLE_WHERE = `deleted_at IS NULL AND status IN ('active','pending','sleeping','rejected')`", expect: 'deleted/rejected 不索引且 purge/wipe 清向量' },
  // T1.3 混合检索融合与合成评测
  { name: '非法 embedding 参数也启用通道', file: 'lib/store.js', from: 'const embeddingActive = embeddingRequestValid(embeddingVector, embeddingModel, embeddingDim)', to: 'const embeddingActive = Array.isArray(embeddingVector)', expect: '无/非法 embedding 参数结果与旧路径逐项一致且不依赖向量表' },
  { name: 'embedding 单独命中被候选闸门挡掉', file: 'lib/store.js', from: 'if (!literalOk && sem < vectorMin && !(emb > 0)) continue', to: 'if (!literalOk && sem < vectorMin) continue', expect: '合法合成向量救回字面未命中并标记 _viaEmbedding/_matchKind' },
  { name: '向量哈希不匹配仍参与排序', file: 'lib/store.js', from: 'if (String(row.content_hash) !== sourceHash(memRow)) continue', to: 'if (false) continue', expect: 'stale 哈希/模型/dim 不匹配与损坏 BLOB 安全跳过' },
  { name: '向量表异常不再安全回退', file: 'lib/store.js', from: '      embeddingScores = scoreVecs\n    } catch {\n      embeddingScores = null\n    }', to: '      embeddingScores = scoreVecs\n    } catch (e) {\n      throw e\n    }', expect: 'database 异常或空向量表安全回退' },
  { name: '评测忘记传查询 embedding 向量', file: 'tools/eval-recall.mjs', from: '      embeddingVector: queryEmbedding.vectors[qi],', to: '      embeddingVector: null,', expect: 'eval 基线不变且合成 embedding synonym 提升、冷启动回退一致' },
  // T1.3b embedding 运行时与插件接线
  { name: 'embedding runtime 关闭分支被跳过（默认关闭仍创建服务）', file: 'lib/embedding-runtime.js', from: 'if (!norm.enabled) {', to: 'if (false) {', expect: 'embedding runtime 默认 disabled：refresh/embedQuery/search/ensureIndex 零成本回退' },
  { name: 'embedding runtime ensureIndex 并发不复用 Promise', file: 'lib/embedding-runtime.js', from: 'if (inFlightIndex) return inFlightIndex', to: 'if (false) return inFlightIndex', expect: 'embedding runtime ready：embedQuery/向量救援/ensureIndex 并发复用' },
  { name: 'embedding runtime 配置切换不重建服务', file: 'lib/embedding-runtime.js', from: "const key = norm.enabled ? JSON.stringify([norm.provider, norm.model, norm.modelPath]) : 'disabled'", to: "const key = norm.enabled ? 'enabled' : 'disabled'", expect: 'embedding runtime 配置切换重建、失败/超时/非法向量回退与 dispose' },
  { name: '插件自动注入不再校验 runtime ready 与向量 model/dim', file: 'index.js', from: "if (rt && rt.status === 'ready' && qe && qe.model === rt.model && qe.dim === rt.dim) {", to: 'if (qe) {', expect: 'index.js 静态接线：refresh/ensureIndex、查询向量快照、注入校验、recall/定时器/API' },
  { name: 'API /search 调用 searchWithEmbedding 不再 await', file: 'lib/api.js', from: '? await deps.searchWithEmbedding(root, query, { limit })', to: '? deps.searchWithEmbedding(root, query, { limit })', expect: 'API /search 兼容：searchWithEmbedding await 分支与同步回退、响应与鉴权不变' },
  // T1.4 可选本地 Embedding 适配（第 29 节 8 条守卫各配一条负向控制）
  { name: '本地适配器 config 维度校验失效（非法 hidden_size 仍继续）', file: 'lib/embeddings-local.js', from: "if (!Number.isInteger(dim) || dim <= 0) return { ok: false, reason: 'model-config-invalid' }", to: "if (false) return { ok: false, reason: 'model-config-invalid' }", expect: '本地适配器：缺路径/非目录/缺文件/config 无效明确失败且不抛' },
  { name: '可选包缺失识别失效（错误不再归为 optional-package-missing）', file: 'lib/embeddings-local.js', from: "if (isModuleNotFound(e)) return { ok: false, reason: 'optional-package-missing' }", to: "if (false) return { ok: false, reason: 'optional-package-missing' }", expect: '本地适配器：可选包缺失返回 optional-package-missing、其他加载错误安全返回' },
  { name: '本地适配器 pipeline 缓存失效（重复加载）', file: 'lib/embeddings-local.js', from: 'if (!pipelinePromise) {', to: 'if (true) {', expect: '本地适配器：注入假模块读取 dim 与模型名、懒加载 pipeline 仅一次' },
  { name: '本地适配器输出维度校验失效（错维度向量未报错）', file: 'lib/embeddings-local.js', from: "if (row.length !== dim) throw new Error('local-embed-dim-mismatch')", to: "if (false) throw new Error('local-embed-dim-mismatch')", expect: '本地适配器：输出 tolist/toList/数组归一、维度校验与错误抛给 service' },
  { name: '本地适配器未禁用远程模型下载', file: 'lib/embeddings-local.js', from: 'mod.env.allowRemoteModels = false', to: 'mod.env.allowRemoteModels = true', expect: '本地适配器：禁用远程下载并按量化文件选择 dtype' },
  { name: '默认 loader 非 local 分支失效（cloud 也走本地适配器）', file: 'lib/embeddings.js', from: "if (cfg.provider !== 'local') return { ok: false, reason: 'provider-not-installed' }", to: "if (false) return { ok: false, reason: 'provider-not-installed' }", expect: '默认 loader 仅 provider=local 走本地适配器、非 local 保持 provider-not-installed' },
  { name: 'runtime 本地适配器缺路径原因丢失（回退状态不明确）', file: 'lib/embedding-runtime.js', from: "const rawReason = typeof svc.reason === 'string' ? svc.reason : ''", to: "const rawReason = ''", expect: 'embedding runtime 在本地适配器缺路径时安全回退且不抛' },
  { name: 'runtime 创建/查询超时不再分离（默认查询超时退化）', file: 'lib/embedding-runtime.js', from: ': (hasExplicitTimeout ? baseTimeoutMs : 60000)', to: ': baseTimeoutMs', expect: 'embedding runtime 创建/查询超时分离且显式 timeoutMs 兼容' },
  // T1.5a Embedding 状态/检测/重建 API 与接线（第 30 节 5 条守卫各配一条负向控制）
  { name: 'embedding status 返回丢掉 ok:true 标记', file: 'lib/api.js', from: '          const r = await deps.embeddingStatus()\n          return json(res, 200, { ok: true, ...r })', to: '          const r = await deps.embeddingStatus()\n          return json(res, 200, { ok: false, ...r })', expect: '依赖齐全时调用并合并' },
  { name: 'embedding 无依赖时不再返回 501', file: 'lib/api.js', from: "          return json(res, 501, { ok: false, error: 'embedding status unavailable' })", to: '          return json(res, 200, { ok: true })', expect: '无依赖时返回 501' },
  { name: 'embedding 依赖抛错时泄露异常信息', file: 'lib/api.js', from: "        } catch {\n          return json(res, 500, { ok: false, error: 'embedding status failed' })\n        }", to: '        } catch (e) {\n          throw e\n        }', expect: '依赖抛错时不崩溃且返回安全错误' },
  { name: 'embedding rebuild 读取客户端 body/path', file: 'lib/api.js', from: '          const r = await deps.embeddingRebuild()', to: '          const body = await readBody(req)\n          const r = await deps.embeddingRebuild(body)', expect: '忽略客户端 body/path' },
  { name: 'embedding status 暴露非统计字段（index 原样返回）', file: 'index.js', from: '            index: { total: index.total, indexed: index.indexed, pending: index.pending, stale: index.stale },', to: '            index,', expect: 'getEmbeddingIndexStats 与 embeddingStatus/test/rebuild' },
  // T1.5b 前端 Embedding 守卫（第 31 节 5 条守卫各配一条负向控制）
  { name: 'ConfigForm 丢掉 embeddingModelPath 映射（配置无法回填）', file: 'src/client.jsx', from: "embeddingModelPath: s.embeddingModelPath || '',", to: "embeddingModelPath: '',", expect: 'ConfigForm embedding 四字段接线' },
  { name: '英文字典丢掉 embedding.statusTitle 键', file: 'src/i18n.js', from: "'embedding.statusTitle': 'Embedding status',", to: "'embedding.statusTitleX': 'Embedding status',", expect: 'embedding 中英字典键集与占位符一致' },
  { name: '测试完成后不再刷新 embedding 状态', file: 'src/client.jsx', from: "      await loadEmbeddingStatus()\n    } catch (e) {\n      if (embeddingMountedRef.current) setTestErr(tr('embedding.testError', { error: resolveEmbeddingError(e?.message || e) }))", to: "      void 0\n    } catch (e) {\n      if (embeddingMountedRef.current) setTestErr(tr('embedding.testError', { error: resolveEmbeddingError(e?.message || e) }))", expect: 'embedding 状态/错误/加载态齐全' },
  { name: 'model-files-missing reason 映射错位（原因本地化失真）', file: 'src/client.jsx', from: "'model-files-missing': 'embedding.reason.model-files-missing',", to: "'model-files-missing': 'embedding.reason.model-path-missing',", expect: 'embedding 原因本地化覆盖状态与已知 reason' },
  { name: '检测按钮去掉禁用防重复', file: 'src/client.jsx', from: 'disabled={testBusy}', to: 'disabled={false}', expect: 'embedding 按钮禁用防重复' },
  // T2.1 无 LLM 捕获降噪（4 条新增守卫各配一条负向控制）
  { name: '原始清洗不去 Markdown 标题装饰', file: 'lib/capture.js', from: "    s = s.replace(/^#{1,6}(?=\\s|$|[\\u4e00-\\u9fff])\\s*/, '')", to: "    s = s // mutated: 不清洗 Markdown 标题", expect: 'cleanRawTurn 清洗 Markdown' },
  { name: '原始捕获跳过清洗直接写原文', file: 'lib/capture.js', from: "    const cleaned = cleanRawTurn(text)\n    const title = rawTitleFromCleaned(cleaned)", to: "    const cleaned = text // mutated: 跳过清洗\n    const title = rawTitleFromCleaned(cleaned)", expect: '无 LLM 原始捕获标题取有效首行' },
  { name: '原始捕获正文缩短丢结论', file: 'lib/capture.js', from: '    const body = takeHeadTail(cleaned, 6000)', to: '    const body = takeHeadTail(cleaned, 60)', expect: '纯装饰空内容不写垃圾卡' },
  { name: '蒸馏失败回退来源标记丢失', file: 'lib/capture.js', from: "      const written = writeRaw('auto-fallback')", to: "      const written = writeRaw('auto')", expect: '蒸馏回退与游标重复跳过契约不变' },
  // T4.1a 调度到点纯函数（3 条新增守卫各配一条负向控制）
  { name: '夜巡非法小时回退失效（未到点也触发）', file: 'lib/scheduler.js', from: 'if (typeof v !== \'number\' && (typeof v !== \'string\' || v.trim() === \'\')) return 18', to: 'if (typeof v !== \'number\' && (typeof v !== \'string\' || v.trim() === \'\')) return 0', expect: '夜巡到点判断' },
  { name: '备份非法间隔回退失效（未到间隔也触发）', file: 'lib/scheduler.js', from: 'const hours = intervalHoursOf(c.backupIntervalHours)', to: 'const hours = Number.isFinite(Number(c.backupIntervalHours)) && Number(c.backupIntervalHours) > 0 ? Number(c.backupIntervalHours) : 1', expect: '备份间隔判断' },
  { name: '人格非法间隔回退失效（未到间隔也触发）', file: 'lib/scheduler.js', from: 'const hours = intervalHoursOf(c.personaIntervalHours)', to: 'const hours = Number.isFinite(Number(c.personaIntervalHours)) && Number(c.personaIntervalHours) > 0 ? Number(c.personaIntervalHours) : 1', expect: '人格间隔判断' },
  // T4.1b index.js 调度接线与启动补跑（3 条新增守卫各配一条负向控制）
  { name: '备份定时器改回空回调（不再复用 runBackupTick）', file: 'index.js', from: 'const backupTimer = setInterval(() => runBackupTick(), 10 * 60_000)', to: 'const backupTimer = setInterval(() => {}, 10 * 60_000)', expect: '调度接线：index.js 复用 scheduler' },
  { name: '人格上次合成时间退回裸 Date.parse（时区失真）', file: 'index.js', from: 'try { return personaWatermarkMs(vaultDir()) } catch { return 0 }', to: "try { return Date.parse(getDb(vaultDir()).prepare('SELECT created_at FROM persona_snapshots ORDER BY id DESC LIMIT 1').get()?.created_at || 0) } catch { return 0 }", expect: '人格调度：读取 persona_snapshots.created_at' },
  { name: '启动补跑定时器不被清理', file: 'index.js', from: 'clearTimeout(startupTimer)', to: 'void startupTimer', expect: '启动补跑：unref + 清理 + stopped' },
  // T5.1 备份警告 / 恢复演练 / 失败安全（3 条新增守卫各配一条负向控制）
  { name: '明文自动备份警告判定被写死为 false（警告块永不显示）', file: 'src/client.jsx', from: "  const autoPlainWarn = (auto && auto.enabled && auto.encrypt === false) || (cfg?.settings?.backupAuto === true && cfg?.settings?.backupEncrypt !== true)", to: '  const autoPlainWarn = false', expect: 'T5.1 备份警告：明文自动备份警告块、判定条件、i18n 占位符与加密引导齐全且无硬编码中文' },
  { name: '导入把 STM 层级一律降回 LTM（恢复演练层级失真）', file: 'lib/importer.js', from: "    const layer = item.layer === 'stm' ? 'stm' : 'ltm'", to: "    const layer = 'ltm'", expect: 'T5.1 恢复演练：加密导出→新库预览导入→记忆与人格快照完整还原' },
  { name: '解密失败不再报错而是忽略口令返回假载荷（失败安全被绕过）', file: 'lib/backup.js', from: "  } catch {\n    throw new Error('解密失败：口令错误或文件已损坏')\n  }", to: "  } catch {\n    return { format: BACKUP_FORMAT, memories: [{ title: '绕过口令', body: '绕过口令导入', layer: 'ltm', kind: 'knowledge', status: 'active', tags: [], strength: 1, ease: 2.5, interval_hours: 24, due_at: new Date().toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }], personaSnapshots: [] }\n  }", expect: 'T5.1 失败安全：错误/缺失口令导入被拒且不污染目标库，自动加密备份缺口令不落盘不推进水位' },
  // T4.2a 调度健康状态纯函数与只读 API（4 条新增守卫各配一条负向控制）
  { name: '夜巡健康 overdue 判断被写死为 false（到期仍显示未到期）', file: 'lib/scheduler.js', from: 'const overduePatrol = patrolEnabled && !!nowDate && nowDate.getHours() >= hour && lastDay !== today', to: 'const overduePatrol = false && patrolEnabled && !!nowDate && nowDate.getHours() >= hour && lastDay !== today', expect: 'T4.2a 调度健康：夜巡' },
  { name: '自动备份关闭时 overdue 仍沿用间隔判定（disabled 仍显示到期）', file: 'lib/scheduler.js', from: '    overdue: backupEnabled ? backupInfo.overdue : false,', to: '    overdue: backupInfo.overdue,', expect: 'T4.2a 调度健康：备份与人格' },
  { name: 'schedule status 无依赖时不再返回 501', file: 'lib/api.js', from: "          return json(res, 501, { ok: false, error: 'schedule status unavailable' })", to: '          return json(res, 200, { ok: true })', expect: 'T4.2a API /schedule/status' },
  { name: 'schedulerStatus 不再读取上次自动备份时间（静态只读接线缺失）', file: 'index.js', from: 'lastBackupAtMs = Math.max(0, parseDbTime(readLastAutoBackupAt(vaultDir())))', to: 'lastBackupAtMs = 0', expect: 'T4.2a index.js 静态接线' },
  // T4.2b 前端调度健康卡（4 条新增守卫各配一条负向控制）
  { name: '调度错误分支清空概览数据（污染主导航）', file: 'src/client.jsx', from: "      if (d && d.ok) { setSchedule(d); setScheduleErr('') }\n      else setScheduleErr(String(d?.error || translate(activeUiLanguage, 'error.unknown')))", to: "      if (d && d.ok) { setSchedule(d); setScheduleErr('') }\n      else { setScheduleErr(String(d?.error || translate(activeUiLanguage, 'error.unknown'))); setOv(null) }", expect: 'T4.2b 概览接入调度状态' },
  { name: '调度健康卡去掉 overdue 警告样式类', file: 'src/client.jsx', from: "{!!s.overdue && <span className=\"ml-schedule-overdue\">{tr('schedule.overdue')}</span>}", to: "{!!s.overdue && <span className=\"ml-schedule-late\">{tr('schedule.overdue')}</span>}", expect: 'T4.2b 调度健康卡' },
  { name: 'schedule.nextAt 英文占位符改名（与中文不一致）', file: 'src/i18n.js', from: "'schedule.nextAt': 'Next expected: {time}',", to: "'schedule.nextAt': 'Next expected: {when}',", expect: 'T4.2b i18n 完整性' },
  { name: 'formatScheduleTime 无效时间返回原文而非空串', file: 'src/client.jsx', from: "  else if (/^\\d{4}-\\d{2}-\\d{2}T/.test(s) || /^\\d{4}-\\d{2}-\\d{2}$/.test(s)) d = new Date(s)\n  else return ''", to: "  else if (/^\\d{4}-\\d{2}-\\d{2}T/.test(s) || /^\\d{4}-\\d{2}-\\d{2}$/.test(s)) d = new Date(s)\n  else return s", expect: 'T4.2b 安全时间与样式' },
  // T2.2b 首次启动向导（4 条守卫共配 6 条负向控制：含新装判定与跳过 patch）
  { name: 'onboardingDone 默认值被改成 true（首次安装不再弹向导）', file: 'index.js', from: '  onboardingDone: z.boolean().default(false),', to: '  onboardingDone: z.boolean().default(true),', expect: 'T2.2b 配置兼容' },
  { name: '向导丢掉新装判定（旧用户升级被强制弹向导）', file: 'src/client.jsx', from: '      if (d.settings && d.settings.onboardingDone !== true && d.isNewInstall === true) setWizardOpen(true)', to: '      if (d.settings && d.settings.onboardingDone !== true) setWizardOpen(true)', expect: 'T2.2b 向导 UI 结构' },
  { name: '免审模式不再要求二次确认（只勾选即可关闭审核）', file: 'src/client.jsx', from: '    const denyAudit = wizardAuditNone === true && wizardAuditConfirm === true', to: '    const denyAudit = wizardAuditNone === true', expect: 'T2.2b 保存与安全边界' },
  { name: '英文推荐徽标占位符改名（与中文不一致）', file: 'src/i18n.js', from: "'onboarding.providerFound': '{count} provider(s) detected: {names}',", to: "'onboarding.providerFound': '{count} provider(s) detected: {list}',", expect: 'T2.2b i18n 完整性' },
  { name: 'isNewInstall 判定恒为 true（已有数据老用户仍被弹向导）', file: 'lib/api.js', from: '          const isNewInstall = !hasData && onlyMigration', to: '          const isNewInstall = true', expect: 'T2.2b 配置兼容与新装判定' },
  { name: '跳过按钮顺带改 auditMode（只应写完成标记）', file: 'src/client.jsx', from: "      ? { onboardingDone: true }\n      : mode === 'strict'", to: "      ? { onboardingDone: true, auditMode: 'all' }\n      : mode === 'strict'", expect: 'T2.2b 保存与安全边界' },
  // T3.1a 外部同步目录支持（3 条新增守卫各配一条负向控制）
  { name: '外部目录缺失不再报 backup-dir-missing（被误判成非目录）', file: 'lib/backup.js', from: "          if (!pathExistsSafe(target)) fail('backup-dir-missing')", to: "          if (false) fail('backup-dir-missing')", expect: 'T3.1a 备份目录解析' },
  { name: '已存在外部同步目录被拒绝回退（外部目录不可用）', file: 'lib/backup.js', from: "          else { dir = target; external = true; fallback = false; error = '' }", to: "          else { fail('backup-dir-missing') }", expect: 'T3.1a 外部同步目录' },
  { name: '备份文件名正则丢掉自家前缀（外部目录其他 json 也会被认作备份）', file: 'lib/backup.js', from: "export const BACKUP_FILE_RE = new RegExp('^' + BACKUP_PREFIX", to: "export const BACKUP_FILE_RE = new RegExp('^.*'", expect: 'T3.1a 外部目录清理安全' },
  // T3.1b 外部备份目录 UI 守卫（1 条新增守卫配一条负向控制）
  { name: '备份解析目录英文占位符改名（与中文不一致）', file: 'src/i18n.js', from: "    'backup.resolvedDir': 'Resolved folder: {dir}',", to: "    'backup.resolvedDir': 'Resolved folder: {path}',", expect: 'T3.1b 备份面板目录信息：解析目录/内外标签/可写状态/回退告警与错误映射齐全，i18n 与配置提示完整且无硬编码中文' },
  // T3.2a1c 同步发现/预览后端守卫（3 条新增守卫各配一条负向控制）
  { name: '同步发现坏 JSON 分支被跳过（错误码退化成 read-failed）', file: 'lib/sync.js', from: '      if (e instanceof SyntaxError) {', to: '      if (false) {', expect: 'T3.2a1c 同步发现：只列自家备份并带只读元数据、按时间倒序/截断/越界拒绝且不改文件与库' },
  { name: '同步预览缺文件名校验被跳过（错误提示退化成文件名不合法）', file: 'lib/api.js', from: "        if (!file) return json(res, 400, { ok: false, error: '缺少备份文件名' })", to: "        if (false) return json(res, 400, { ok: false, error: '缺少备份文件名' })", expect: 'T3.2a1c 同步 API：/sync/files 与 /sync/preview 需令牌、只认自家文件名、忽略客户端目录且非法目录回落只读' },
  { name: '同步预览改为 applyImport（只读预览会写库）', file: 'lib/sync.js', from: '    const p = previewImport(root, raw, { mode, passphrase })', to: '    const p = applyImport(root, raw, { mode, passphrase })', expect: 'T3.2a1c 同步预览：真实明文/加密载荷摘要与预览一致、坏文件/缺口令安全失败且预览不写库' },
  // T3.2a2 导入面板同步目录 UI 守卫（1 条新增守卫配一条负向控制）
  { name: '导入面板目录发现退回 /backup（不再走 /sync/files 只读发现）', file: 'src/client.jsx', from: "    const r = await api('/sync/files')", to: "    const r = await api('/backup')", expect: 'T3.2a2 导入面板同步目录 UI：目录发现/预览走 /sync 只读接口，元数据/截断/只读提示与错误映射齐全，i18n 完整且无硬编码中文' },
  // T3.2b3b 导入锁守卫（1 条新增守卫配一条负向控制）
  { name: '导入锁释放不校验 token（会删掉别人的锁）', file: 'lib/importer.js', from: '    if (!info || info.token !== lock.token) return false', to: '    if (!info) return false', expect: 'T3.2b 导入锁守卫：重复获取被拒且不误删他锁、过期锁可清理、持锁导入被拒、失败导入后锁已释放' },
  // T3.2b3c 冲突清单与删除冲突守卫（1 条新增守卫配一条负向控制）
  { name: '删除对齐冲突仍执行删除（覆盖本地较新修改）', file: 'lib/importer.js', from: '    if (parseEpoch(row.updated_at) > parseEpoch(d.deleted_at)) { deleteConflict++; continue }', to: '    if (false) { deleteConflict++; continue }', expect: 'T3.2b 冲突清单与删除冲突守卫：同源/异源冲突不覆盖本地且冲突条目入清单、较新本地修改拒绝删除对齐、正常删除仍生效' },
  // T3.2b3d 无冲突自动导入守卫（1 条新增守卫配一条负向控制）
  { name: '自动导入开关失效（未开启也执行自动导入）', file: 'lib/sync.js', from: '  if (enabled !== true) {\n    return { ok: false, code: "auto-import-disabled", error: "未开启无冲突增量自动导入" }\n  }', to: '  if (false) {\n    return { ok: false, code: "auto-import-disabled", error: "未开启无冲突增量自动导入" }\n  }', expect: 'T3.2b 自动导入守卫：默认关闭、显式开启只导入一次、冲突阻断、API 默认关与鉴权' },
  // T3.2b UI 守卫（1 条新增守卫配一条负向控制）
  { name: '自动导入按钮绕过 /sync/auto-import 改用只读预览', file: 'src/client.jsx', from: "      const r = await api('/sync/auto-import', { method: 'POST', body: { file: src.kind === 'dir' ? src.name : '', passphrase: pass } })", to: "      const r = await api('/sync/preview', { method: 'POST', body: { file: src.kind === 'dir' ? src.name : '', passphrase: pass } })", expect: 'T3.2b UI 守卫：配置项与 i18n 完整、自动导入按钮走 /sync/auto-import 且结果分支齐全、冲突清单渲染与样式齐全、JSX 无硬编码中文' },
  // T3.3 环境变量口令与定时导出（1 条新增守卫配一条负向控制）
  { name: 'CLI auto-backup 忽略 --encrypt（明文落盘）', file: 'tools/import-export.mjs', from: "      encrypt: has('encrypt'),", to: '      encrypt: false,', expect: 'T3.3 环境变量口令与定时导出：CLI 忽略口令参数、只读环境变量、明文/加密导出、预览与 auto-backup 加密/缺口令不写盘' },
  // T3.3 同步 CLI 列表/预览/导入/冲突/锁（1 条新增守卫配一条负向控制）
  { name: 'CLI sync-import 跳过确认直接写库', file: 'tools/import-export.mjs', from: "    if (!has('confirm-import')) {", to: '    if (false) {', expect: 'T3.3 同步 CLI：列表只认自家文件与元数据、只读预览、确认导入/幂等跳过、冲突与导入锁、加密预览及静态守卫' },
  // T2.3 审核批量（1 条新增守卫配一条负向控制）
  { name: '批量批准不过滤 pending（已删除/非待审也被提交）', file: 'src/client.jsx', from: "const ids = reviewItems.filter((m) => m.status === 'pending' && reviewSelected.includes(m.id)).map((m) => m.id)", to: "const ids = reviewItems.filter((m) => reviewSelected.includes(m.id)).map((m) => m.id)", expect: 'T2.3 审核批量：勾选/确认/逐条提交/失败保留选中静态守卫与状态机不绕过' },
  // T2.3 审核摘要/疑似重复/快捷键（1 条新增守卫配一条负向控制）
  { name: '快捷键不再忽略输入控件（输入时触发批量）', file: 'src/client.jsx', from: "if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return", to: 'if (false) return', expect: 'T2.3 审核摘要/疑似重复/快捷键守卫：来源与同名重复统计、摘要/批量/结果 JSX、键盘 effect、样式与 i18n 完整且审核 JSX 无硬编码中文' },
  // T6.3 后端内容语言（1 条新增守卫配一条负向控制）
  { name: '夜巡模板忽略语言参数', file: 'lib/patrol.js', from: 'const tpl = patrolTemplate(lang)', to: "const tpl = patrolTemplate('zh-CN')", expect: 'T6.3 后端内容语言（persona/patrol 双语模板与运行时）：英文模板/运行时输出英文且保留原中文标题，默认与 zh-CN 保持中文，夜巡报告与摘要随语言切换' },
  // T6.3 后端生成 prompt 语言指令与调用方传参（1 条新增守卫配一条负向控制）
  { name: '蒸馏提示词忽略语言选择', file: 'lib/capture.js', from: 'system: isEnglish(lang) ? DISTILL_SYSTEM_EN : DISTILL_SYSTEM_ZH,', to: 'system: DISTILL_SYSTEM_ZH,', expect: 'T6.3 后端生成 prompt 语言指令与调用方传参：蒸馏/语义扩写/画像/夜巡按 lang 切换双语提示且默认中文，调用方按 uiLang 传 lang，无新增语言配置与 fetch 出站' },
  // T6.3 后端 API 手动路径跟随 uiLang（1 条新增守卫配一条负向控制）
  { name: '人格接口忽略 uiLang 传参', file: 'lib/api.js', from: 'const cur = currentPersona(root, contentLangOf(getSettings()))', to: 'const cur = currentPersona(root)', expect: 'T6.3 后端 API 手动路径：/persona、/persona/synthesize 与 /patrol 跟随 uiLang（en 输出英文并保留原中文标题，auto/zh-CN 回退中文）' },
  { name: 'F1 工作记忆注入取 .text（maskSensitive 返回字符串）', file: 'index.js', from: "if (wb) blocks.push('', maskSensitive(wb))", to: "if (wb) blocks.push('', maskSensitive(wb).text)", expect: 'F1 工作记忆注入' },
  { name: 'F2 Persona 素材退回标题-only（不发送正文与日期）', file: 'lib/persona.js', from: '    const line = `- [${m.kind}] ${m.title}（强度 ${m.strength}，${personaMaterialDate(m?.updated_at)}）：${excerpt}`', to: '    const line = `- [${m.kind}] ${m.title}（强度 ${m.strength}）`', expect: 'F2 Persona 素材' },
  { name: 'F3 注入预览去掉 dry-run 分支（写 lastInjectedKey 并污染预览）', file: 'index.js', from: 'if (!dryRun) st.lastInjectedKey = key', to: 'st.lastInjectedKey = key', expect: 'F3 注入预览去副作用' },
  { name: 'F4 排除后重聚合快照标记成普通手动来源（临时快照推进水位）', file: 'lib/persona.js', from: ".run(content, summary.slice(0, 200), 'exclusion-refresh', material.length, JSON.stringify(evidenceIds))", to: ".run(content, summary.slice(0, 200), 'manual', material.length, JSON.stringify(evidenceIds))", expect: 'F4 排除证据即时失效' },
  { name: 'F5 LLM 失败快照不再标记降级 trigger（失败也推进水位）', file: 'lib/persona.js', from: "const storedTrigger = mode === 'llm' ? trigger : (degraded ? `${trigger}-fallback` : trigger)", to: 'const storedTrigger = trigger', expect: 'F5 LLM 失败不推进重试水位' },
]

// ---- 运行器（0.2.16 自恢复）：残留 .neg 先还原、文件锁防并发、每条 try/finally 还原 ----
const LOCK = path.join(ROOT, '.neg-controls.lock')
function restoreResidue() {
  let restored = 0
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === '.git') continue
      const p = path.join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (name.endsWith('.neg')) {
        copyFileSync(p, p.slice(0, -4))
        rmSync(p, { force: true })
        restored++
      }
    }
  }
  walk(ROOT)
  if (restored) console.log(`已还原 ${restored} 处上次中断残留的变异文件`)
  return restored
}
restoreResidue()
let lockFd
try {
  lockFd = openSync(LOCK, 'wx')
  writeFileSync(LOCK, String(process.pid))
} catch {
  // 锁里记 pid：进程已死（被 kill）则清 stale 锁继续，活着才拒绝并发
  const pid = Number(readFileSync(LOCK, 'utf8').trim())
  let alive = false
  if (pid) { try { process.kill(pid, 0); alive = true } catch {} }
  if (alive) {
    console.error(`另一个 neg-controls 正在运行（pid ${pid}），拒绝并发`)
    process.exit(2)
  }
  console.log('清除上次中断留下的 stale 锁')
  rmSync(LOCK, { force: true })
  lockFd = openSync(LOCK, 'wx')
  writeFileSync(LOCK, String(process.pid))
}
process.on('exit', () => { try { closeSync(lockFd); rmSync(LOCK, { force: true }) } catch {} })
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => { restoreResidue(); process.exit(130) })
}

let bad = 0
for (const c of cases) {
  const p = `${ROOT}/${c.file}`
  const bak = p + '.neg'
  copyFileSync(p, bak)
  let out = ''
  try {
    const src = readFileSync(p, 'utf8')
    const occurrences = src.split(c.from).length - 1
    if (occurrences === 0) {
      console.log(`  ?? 变异点没找到：${c.name}`)
      bad++
      continue
    }
    if (occurrences > 1) {
      console.log(`  ?? 变异点不唯一（出现 ${occurrences} 次）：${c.name}`)
      bad++
      continue
    }
    writeFileSync(p, src.replace(c.from, c.to))
    try {
      // 固定子进程时区：CI 默认 UTC 时「空格 UTC 被当本地时间解析」会偏 0 小时，
      // 时区负向控制会空转（本地 +08 能红、CI 却绿）。固定成 +08 让控制在所有环境都能红。
      out = execFileSync('node', [`${ROOT}/tools/smoke.mjs`], {
        encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, TZ: 'Asia/Shanghai' },
      })
    } catch (e) {
      out = String(e.stdout || '') + String(e.stderr || '')
    }
  } finally {
    // 无论正常/异常/变异点缺失都还原源码并删备份
    try { copyFileSync(bak, p) } catch {}
    rmSync(bak, { force: true })
  }
  if (!out) continue
  const fails = out.split('\n').filter((l) => l.startsWith('FAIL'))
  const hit = fails.some((l) => l.includes(c.expect))
  const total = /==== (\d+) pass \/ (\d+) fail ====/.exec(out)
  console.log(`${hit ? 'ok  ' : 'BAD '} ${c.name} → ${fails.length} FAIL${total ? ` (${total[1]} pass/${total[2]} fail)` : ''}`)
  if (!hit) { bad++; console.log('     失败项：' + fails.slice(0, 4).join(' | ')) }
}

console.log(bad ? `\n${bad} 个负向控制无效` : '\n全部负向控制有效')
process.exit(bad ? 1 : 0)
