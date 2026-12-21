#!/usr/bin/env node
// 忆枢 · 命令行导入 / 导出 / 备份与同步（不依赖 DSH 运行，直接操作 SQLite 库）
//
// 用法：
//   node tools/import-export.mjs --export backup.json
//   node tools/import-export.mjs --import backup.json --dry-run
//   node tools/import-export.mjs --import backup.json --mode merge
//   node tools/import-export.mjs --import backup.json --mode replace --confirm REPLACE
//   node tools/import-export.mjs --auto-backup [--encrypt] [--keep 7] [--sync-dir <dir>]
//   node tools/import-export.mjs --sync-list [--sync-dir <dir>]
//   node tools/import-export.mjs --sync-preview [--sync-dir <dir>] [--file <name>]
//   node tools/import-export.mjs --sync-import --confirm-import [--sync-dir <dir>] [--file <name>]
//
//   --vault <dir>    指定记忆库目录（默认 $MEMORY_LATTICE_DIR 或 $DSH_HOME/memory-lattice）
//   --sync-dir <dir> 同步/自动备份目录（空 = 库内 backups；外部目录规则由 backup.inspectBackupDir 校验）
//   --mode           skip（默认）| merge | new | replace
//   --dry-run        只预览，不写库
//   --confirm        整库替换时必须传 REPLACE
//   --confirm-import 确认执行同步导入（缺省时 --sync-import 只预览，返回 1）
//   口令只从环境变量 MEMORY_LATTICE_BACKUP_PASSPHRASE 读取（CLI 不接收口令参数；加密导出至少 8 个字符）
//   退出码：0 成功/无冲突；1 参数/IO/预览/导入/加密缺口令/锁冲突等错误；
//           2 发现冲突或来源不同（需人工处理，不覆盖冲突项）
//
// 为什么要有它：插件只能在 DSH 里跑；换机器 / 备份恢复 / 批量搬迁时，
// 一个不依赖宿主的 CLI 比「先启动 DSH 再点按钮」可靠得多。

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import process from 'node:process'
import { getDb, closeAllDb } from '../lib/db.js'
import { previewImport, applyImport, IMPORT_MODES } from '../lib/importer.js'
import {
  buildPayload, encryptPayload, BACKUP_PASS_ENV,
  inspectBackupDir, readBackupFile, runAutoBackup,
} from '../lib/backup.js'
import { listSyncFiles, previewSyncFile } from '../lib/sync.js'

function arg(name, fallback = '') {
  const i = process.argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = process.argv[i + 1]
  return v && !v.startsWith('--') ? v : 'true'
}
const has = (name) => process.argv.includes(`--${name}`)

export function resolveVaultDir() {
  const explicit = String(arg('vault') || process.env.MEMORY_LATTICE_DIR || '').trim()
  if (explicit) return path.resolve(explicit)
  const home = String(process.env.DSH_HOME || '').trim() || path.join(os.homedir(), '.dsh')
  return path.join(home, 'memory-lattice')
}

// 口令只从环境变量读：不接受命令行口令参数、不落盘、不进日志。
const passphraseFromEnv = () => String(process.env[BACKUP_PASS_ENV] || '').trim()

/** 导出走与 UI/自动备份同一套 buildPayload + encryptPayload，字段不再落后于 v3 结构。 */
function doExport(root, outPath, { since = '', passphrase = '' } = {}) {
  const { payload, stats } = buildPayload(root, { since })
  const text = passphrase ? encryptPayload(payload, passphrase) : JSON.stringify(payload, null, 2)
  mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true })
  writeFileSync(path.resolve(outPath), text, 'utf8')
  return { ...stats, encrypted: !!passphrase, bytes: Buffer.byteLength(text) }
}

function parseMode() {
  const m = arg('mode', 'skip')
  return IMPORT_MODES.includes(m) ? m : 'skip'
}

function pickLatestSyncFile(root, setting) {
  const listing = listSyncFiles(root, setting)
  if (!listing.ok) {
    const code = listing.error || listing.dirInfo?.error || 'backup-dir-invalid'
    return { ok: false, error: `同步目录无效：${code}` }
  }
  if (!listing.files.length) {
    return { ok: false, error: '同步目录没有可导入的备份文件' }
  }
  return { ok: true, file: listing.files[0].name }
}

function hasSyncConflict(p) {
  return (p.conflict || 0) > 0 || (p.deleteConflict || 0) > 0 || p.sameSource === false
}

function printSyncPreview(p, dir, file) {
  console.log(`目录：${dir || '-'}`)
  console.log(`文件：${file}`)
  console.log(`  共 ${p.total} 条 → 新建 ${p.create} · 更新 ${p.update} · 跳过 ${p.skip} · 合并 ${p.merge} · 删除 ${p.deleted} · 冲突 ${p.conflict} · 删除冲突 ${p.deleteConflict}`)
  console.log(`  来源一致：${p.sameSource ? '是' : '否'}`)
  console.log(`  画像快照 ${p.personaTotal || 0} 个（新增 ${p.personaNew || 0}） · 待办 ${p.working || 0} 条`)
  if (Array.isArray(p.issues) && p.issues.length) {
    console.log('  提示：')
    for (const s of p.issues) console.log(`   - ${s}`)
  }
  if (Array.isArray(p.conflictList) && p.conflictList.length) {
    console.log('  冲突清单：')
    for (const c of p.conflictList) console.log(`   - #${c.id} ${c.title || ''} ${c.reason || ''}`)
  }
}

function main() {
  const root = resolveVaultDir()
  const exportTo = arg('export')
  const importFrom = arg('import')
  const passphrase = passphraseFromEnv()

  if (exportTo && exportTo !== 'true') {
    const since = has('full') ? '' : String(arg('since') || '').trim()
    const r = doExport(root, exportTo, { since, passphrase })
    console.log(`导出完成 → ${path.resolve(exportTo)}`)
    console.log(`  模式 ${r.mode} · 记忆 ${r.memories} 条 · 画像快照 ${r.personas} 个 · ${r.encrypted ? '已加密' : '明文'} · 来源库 ${root}`)
    return 0
  }

  if (importFrom && importFrom !== 'true') {
    const raw = readFileSync(path.resolve(importFrom), 'utf8')
    const mode = parseMode()
    if (has('dry-run')) {
      const p = previewImport(root, raw, { mode, passphrase })
      if (!p.ok) { console.error('预览失败：' + p.error); return 1 }
      console.log(`[dry-run] 模式 ${mode} · 目标库 ${root}${passphrase ? ' · 已带口令' : ''}`)
      console.log(`  共 ${p.total} 条 → 新建 ${p.create} · 跳过 ${p.skip} · 合并 ${p.merge}`)
      console.log('  按类型：' + Object.entries(p.byKind).map(([k, n]) => `${k}:${n}`).join(' '))
      console.log('  按层：' + Object.entries(p.byLayer).map(([k, n]) => `${k}:${n}`).join(' '))
      if (p.personaTotal) console.log(`  画像快照：${p.personaTotal} 个（新增 ${p.personaNew}）`)
      if (p.issues.length) console.log('  提示：' + p.issues.join('；'))
      for (const s of p.samples) console.log(`   - [${s.action}] ${s.title}${s.nearId ? ` → #${s.nearId}` : ''}`)
      return 0
    }
    const r = applyImport(root, raw, { mode, confirm: arg('confirm'), passphrase })
    if (!r.ok) { console.error('导入失败：' + r.error); return 1 }
    console.log(`导入完成（${r.mode}）`)
    console.log(`  新建 ${r.created} · 跳过 ${r.skipped} · 合并 ${r.merged} · 画像 ${r.personas}${r.wiped ? ` · 先清空 ${r.wiped}` : ''}`)
    return 0
  }

  if (has('auto-backup')) {
    const r = runAutoBackup(root, {
      dir: String(arg('sync-dir') || ''),
      encrypt: has('encrypt'),
      keep: Number(arg('keep')) || 7,
    })
    if (!r || !r.ok) {
      if (r?.skipped === 'passphrase-missing') {
        console.error(`自动备份失败：已要求加密但未设置环境变量 ${BACKUP_PASS_ENV}（不会写入明文备份，也不推进水位）`)
      } else {
        console.error('自动备份失败：' + String(r?.error || r?.skipped || '未知错误'))
      }
      return 1
    }
    console.log(`自动备份完成 → ${r.file}`)
    console.log(`  模式 ${r.mode} · 记忆 ${r.stats?.memories ?? 0} 条 · 画像快照 ${r.stats?.personas ?? 0} 个 · ${r.bytes} 字节 · 保留 ${r.kept} 份 · ${has('encrypt') ? '已加密' : '明文'}`)
    console.log(`  输出目录 ${r.dir}`)
    return 0
  }

  if (has('sync-list')) {
    const r = listSyncFiles(root, String(arg('sync-dir') || ''))
    if (!r.ok) {
      const code = r.error || r.dirInfo?.error || 'backup-dir-invalid'
      console.error(`同步目录错误：${code}（dirInfo.error: ${r.dirInfo?.error || code}）`)
      return 1
    }
    const d = r.dirInfo || {}
    console.log(`同步目录：${d.dir}${d.external ? '（外部目录）' : ''}`)
    console.log(`  文件总数 ${r.total} 个${r.truncated ? ' · 列表已截断' : ''}`)
    if (!r.files.length) {
      console.log('  目录内没有可导入的备份文件')
      return 0
    }
    for (const f of r.files) {
      const when = f.mtime ? new Date(f.mtime).toISOString() : '-'
      const enc = f.encrypted ? 'encrypted' : 'plain'
      const status = f.readable ? 'readable' : (f.error || 'unreadable')
      console.log(`  ${f.name} | ${f.size} | ${when} | ${enc} | ${f.format || '-'} | ${f.exportedAt || '-'} | ${status}`)
    }
    return 0
  }

  if (has('sync-preview')) {
    const setting = String(arg('sync-dir') || '')
    const mode = parseMode()
    let file = String(arg('file') || '').trim()
    if (!file) {
      const pick = pickLatestSyncFile(root, setting)
      if (!pick.ok) { console.error('预览失败：' + pick.error); return 1 }
      file = pick.file
    }
    const dirInfo = inspectBackupDir(root, setting)
    const p = previewSyncFile(root, setting, file, { mode, passphrase })
    if (!p || !p.ok) { console.error('预览失败：' + String(p?.error || '未知错误')); return 1 }
    printSyncPreview(p, dirInfo.ok ? dirInfo.dir : '', p.file || file)
    return hasSyncConflict(p) ? 2 : 0
  }

  if (has('sync-import')) {
    const setting = String(arg('sync-dir') || '')
    const mode = parseMode()
    let file = String(arg('file') || '').trim()
    if (!file) {
      const pick = pickLatestSyncFile(root, setting)
      if (!pick.ok) { console.error('导入失败：' + pick.error); return 1 }
      file = pick.file
    }
    const dirInfo = inspectBackupDir(root, setting)
    const displayDir = dirInfo.ok ? dirInfo.dir : ''
    const p = previewSyncFile(root, setting, file, { mode, passphrase })
    if (!p || !p.ok) { console.error('预览失败：' + String(p?.error || '未知错误')); return 1 }
    const targetFile = p.file || file

    if (!has('confirm-import')) {
      console.log('预览模式：加 --confirm-import 才会写入')
      printSyncPreview(p, displayDir, targetFile)
      return 1
    }

    const changes =
      (p.create || 0) + (p.update || 0) + (p.merge || 0) + (p.deleted || 0) +
      (p.personaNew || 0) + (p.working || 0)
    if (changes <= 0) {
      printSyncPreview(p, displayDir, targetFile)
      console.log('没有需要写入的变更')
      return hasSyncConflict(p) ? 2 : 0
    }

    if (!dirInfo.ok) {
      console.error('导入失败：' + (dirInfo.error || 'backup-dir-invalid'))
      return 1
    }
    let raw
    try {
      raw = readBackupFile(dirInfo.dir, targetFile)
    } catch (e) {
      console.error('读取同步文件失败：' + String(e?.message || e))
      return 1
    }
    const r = applyImport(root, raw, { mode, confirm: arg('confirm'), passphrase })
    if (!r || !r.ok) {
      if (r?.code === 'IMPORT_LOCKED') {
        console.error('导入失败：另一个导入正在进行（IMPORT_LOCKED，请稍后重试）')
      } else {
        console.error('导入失败：' + String(r?.error || '未知错误'))
      }
      return 1
    }
    console.log(`导入完成（${r.mode}）· 文件 ${targetFile}`)
    console.log(`  新建 ${r.created} · 更新 ${r.updated} · 跳过 ${r.skipped} · 合并 ${r.merged} · 删除 ${r.deleted} · 冲突 ${r.conflict} · 删除冲突 ${r.deleteConflict} · 画像 ${r.personas} · 待办 ${r.working ?? 0} · 先清空 ${r.wiped ? `是（${r.wiped} 条）` : '否'}`)
    if ((r.conflict || 0) > 0 || (r.deleteConflict || 0) > 0 || r.sameSource === false) {
      console.error('提示：存在冲突或来源不一致，冲突项未被覆盖，请人工核对后处理')
      for (const c of (p.conflictList || [])) console.error(`   - #${c.id} ${c.title || ''} ${c.reason || ''}`)
      return 2
    }
    return 0
  }

  console.error('用法：')
  console.error('  node tools/import-export.mjs --export <out.json> [--full | --since <ISO>] [--vault <dir>]')
  console.error('  node tools/import-export.mjs --import <in.json> [--mode skip|merge|new|replace] [--dry-run] [--confirm REPLACE] [--vault <dir>]')
  console.error('  node tools/import-export.mjs --auto-backup [--encrypt] [--keep <n>] [--sync-dir <dir>] [--vault <dir>]')
  console.error('  node tools/import-export.mjs --sync-list [--sync-dir <dir>] [--vault <dir>]')
  console.error('  node tools/import-export.mjs --sync-preview [--sync-dir <dir>] [--file <name>] [--mode skip|merge|new|replace] [--vault <dir>]')
  console.error('  node tools/import-export.mjs --sync-import [--confirm-import] [--sync-dir <dir>] [--file <name>] [--mode skip|merge|new|replace] [--confirm REPLACE] [--vault <dir>]')
  console.error('  --vault <dir>    指定记忆库目录（默认 $MEMORY_LATTICE_DIR 或 $DSH_HOME/memory-lattice）')
  console.error('  --sync-dir <dir> 同步/自动备份目录（空 = 库内 backups；外部目录规则由 backup.inspectBackupDir 校验）')
  console.error('  --mode           skip（默认）| merge | new | replace')
  console.error('  --dry-run        只预览，不写库')
  console.error('  --confirm        整库替换时必须传 REPLACE')
  console.error('  --confirm-import 确认执行同步导入（缺省时 --sync-import 只预览，返回 1）')
  console.error(`  口令只从环境变量 ${BACKUP_PASS_ENV} 读取（CLI 不接收口令参数；加密导出至少 8 个字符）`)
  console.error('  退出码：0 成功/无冲突；1 参数/IO/预览/导入/加密缺口令/锁冲突等错误；2 发现冲突或来源不同（需人工处理，不覆盖冲突项）')
  return 1
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('import-export.mjs')) {
  let code = 1
  try { code = main() } catch (e) { console.error('出错：' + String(e?.message || e)); code = 1 }
  finally { closeAllDb() }
  process.exit(code)
}
