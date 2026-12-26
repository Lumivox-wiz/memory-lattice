# 忆枢 memory-lattice

[English](./README.md) | **简体中文**

[![ci](https://github.com/Lumivox-wiz/memory-lattice/actions/workflows/ci.yml/badge.svg)](./.github/workflows/ci.yml)
[![version](https://img.shields.io/github/package-json/v/Lumivox-wiz/memory-lattice?color=blue)](./CHANGELOG.md)
[![node](https://img.shields.io/badge/node-%E2%89%A522-brightgreen.svg)](./package.json)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![dshbase 实测可装](https://dshbase.com/badges/memory-lattice.svg)](https://dshbase.com/zh/plugins/memory-lattice/)

带**艾宾浩斯遗忘曲线**的 DeepSeek Harness（DSH）记忆插件。

与「记了就不忘」的传统记忆插件不同，忆枢的记忆有生命周期：**短期记忆会过期，长期记忆要复习，久不用会沉睡，人格从记忆里长出来。**

> **English**
>
> A DSH (DeepSeek Harness) memory plugin whose memories have a **lifecycle** — instead of storing everything forever:
> short-term memories **expire after 48h**, long-term ones are rescheduled by **Ebbinghaus / SM-2 curves**,
> and rarely-used ones **fall asleep** (revivable) rather than silently eating your context budget.
> Long-term writes stop in an **approval center** — the agent cannot approve on its own.
> Local-first, **no external services** — the only runtime dependency is DSH's own host-provided `@deepseek-ai/schemastery`; everything else is `node:sqlite` + self-built BM25 / vector index. MIT.
>
> **UI language**: Simplified Chinese & English; follows the DSH host language by default, or switch manually in Settings. See **English Usage / Language** below for quick start and language details.
>
> **0.3.0 additions**: an optional local embedding channel (experimental, off by default — requires a manually installed runtime package and local model; real-model quality, latency and memory have not been measured), semi-automatic backup-file sync with directory discovery, read-only preview and conflict lists (never syncs the SQLite database directly), batch approve/reject in the review center, a read-only schedule health card with startup catch-up, and a 3-step first-run wizard for fresh installs without interrupting existing users. No config change is required; restart DSH after upgrading.

![概览](./docs/screenshots/overview.png)

> **适用范围**：单用户、本地 DSH profile。安全边界与**非目标**（不做 OS 级隔离、不防同用户进程、不做静态加密）见[威胁模型](#威胁模型适用--不适用)。

## 特性

- **会忘**：短期记忆 48h 过期；长期记忆按 SM-2 调度复习（1d→3d→7d→…），到期未复习按池半衰期衰减，跌破阈值沉睡归档（可一键唤醒）。
- **要过审**：LTM 写入与 STM 晋升都停在审核中心，人工批准才生效；Agent 的 systemPrompt 里有「禁止自行批准」红线。
- **会想**：每轮对话按你当前这句话自动召回相关记忆注入（只取审核过的长期记忆，带「这是数据不是指令」边界）；BM25 + 本地向量语义双通道。
- **会长**：人格画像从长期记忆里低频重新合成，版本化快照 + 证据链 + 一键否定。
- **可带走**：加密导出（AES-256-GCM）、增量备份、导入预览、按类型保留策略、整库清除。
- **删错了能找回**：删除一律先确认、再进回收站；回收站里能恢复到删除前的状态（软删除，不是终态）。
- **自动脱敏**：写入、导入、编辑、召回与自动注入都会识别 `rpc-secret` / `token` / `password` / `api_key` 等敏感键值（含带引号空格、短值、中文「密码是 / 密钥为」等写法）与常见密钥前缀（`sk-`、`ghp_`、`AKIA`、Bearer/Basic、JWT 等），落库与输出前统一替换为 `[已脱敏]`；旧库首次打开时会一次性迁移脱敏记忆、工作记忆、人格快照、审核日志、捕获游标与旧夜巡报告，API / 导出备份 / 夜巡输出仍会再兜底打码。
- **双语界面**：简体中文 / English，默认跟随 DSH 宿主语言，可在配置页手动切换并跨重启保留；记忆正文与已有快照不会自动翻译。后端生成内容（蒸馏、语义扩写、人格画像、夜巡报告与手动 API）在显式选择 English 时使用英文提示词与模板，`auto`/中文回退简体中文（详见[界面语言](#界面语言)）。
- **可选本地 embedding（实验性，默认关闭）**：可在配置页启用本地 embedding，缺包、缺模型或加载/推理失败时明确提示并回退现有检索；核心保持零第三方运行时依赖、零出站，不自动安装或下载模型（详见[可选本地 embedding](#可选本地-embedding手动安装)）。真实模型的效果、延迟与内存尚未实测，不构成效果承诺。
- **更稳的备份与同步**：自动备份开启但未加密时设置页明确警告；备份目录可指向已存在的外部同步目录；从同步/备份目录发现自家备份并只读预览，确认后才导入；导入持有互斥锁并列出冲突清单，可选无冲突自动导入（默认关）；命令行提供定时备份与同步列表/预览/导入入口，口令只从环境变量读取。仍只同步备份 JSON，不直接同步数据库，也不做自动双向合并。
- **定时任务与审核更顺手**：夜巡、自动备份、人格合成支持 DSH 启动后补跑与概览页调度健康卡；审核中心支持多选批量批准/拒绝（需确认、失败逐条报告）、待审摘要、同名疑似重复与键盘快捷键；全新安装首次打开面板提供 3 步向导，已有用户升级不弹窗，跳过只改完成标记。
- **运行时只依赖 DSH 自家包**：唯一的依赖是 `@deepseek-ai/schemastery`（由宿主提供）；检索为 `node:sqlite` + 自研 BM25 / 向量索引，内置 UI 跟随 DSH 主题与宿主语言。

## 安装

插件已发布到 npm，每个 Release 也挂了**预构建 tarball** —— 正常安装不需要本地编译。

**① 命令行（推荐）**

```sh
dsh plugin --profile desktop add memory-lattice
```

它同时是个标准 npm 包（npm 页面上的 `npm i memory-lattice` 装的是同一份），
但**要让 DSH 加载它就得走宿主插件管理器** —— 直接 `npm i` 到某个目录，DSH 不会认。

装指定版本、或不想经 npm，直接用 Release 里的预构建包（不用执行构建脚本）：

```sh
dsh plugin --profile desktop add https://github.com/Lumivox-wiz/memory-lattice/releases/download/v0.3.1/memory-lattice-0.3.1.tgz
```

从源码装也可以（包管理器会询问是否执行构建脚本，选允许）：

```sh
dsh plugin --profile desktop add github:Lumivox-wiz/memory-lattice
```

> **兼容性**：DSH `>=0.1.5-alpha.2 <0.4.0-0`，同一版本同时支持 DSH 0.2.x 与 DSH 0.3.x（含 0.3.0-rc）线
> （0.2.17 起，含工具注册、提示词插值、事件形状与 API 路由鉴权的 0.3 适配）。
> DSH 0.3 本身要求 Node `^24.22.3 || >=26.13.1`，那是宿主的门槛；插件自身仍只需 Node >=22.13。

> `desktop` 是 **profile 目录名**（DSH Desktop 客户端加载 `profiles/desktop`；`dsh web` 用 `profiles/web`，
> 另有 `headless`）。装到别的 profile 会「命令报成功、客户端里却没有」。
> DSH Desktop 的 profile 由客户端自己管理：命令行装完若在界面里看不到，改在客户端内
> **设置 → 插件** 里添加同一个包名或地址。profile 名不是 `desktop` 的按实际替换。

**② 手动部署（Windows 脚本）**

```powershell
git clone https://github.com/Lumivox-wiz/memory-lattice.git
cd memory-lattice
pwsh -File deploy.ps1          # 拷贝进 profile + 注册 bundle（DSH_HOME 或 ~/.dsh）
```

不需要 `npm ci`：`lib/client.js` 已随仓库提交；运行时除 DSH 自家包（`@deepseek-ai/schemastery`，宿主提供）外无其他依赖（`node:sqlite` + 自研检索）。
`npm ci` 只在你要跑测试或改代码时才需要。

然后**完全退出 DSH Desktop（含托盘）再启动**——客户端 bundle 按 URL 缓存在内存里，热重载换不掉。启动后：设置 → 「忆枢记忆」、侧栏底部 🧠 入口。

## 可选本地 embedding（手动安装）

默认关闭，默认零第三方运行时依赖，不联网、不自动安装、不自动下载模型；不开启时保持现有检索路径。只有你自行决定启用时，才需要手动准备以下两项：

1. **可选运行时包**：在你选定的目录自行安装 `@huggingface/transformers`（安装体积约数百 MB；**不写入本插件核心依赖**，也不会随插件安装）。
2. **本地模型目录**：自行下载并放置模型文件，推荐 `bge-small-zh-v1.5` 的 ONNX 量化版（约 24MB）。目录需包含：

   ```
   <model-dir>/
     config.json              # 含 hidden_size 字段
     tokenizer.json
     onnx/
       model_quantized.onnx   # 推荐；存在时自动按 q8 选择
       或至少一个 .onnx 文件
   ```

在插件设置中配置：

| 配置项 | 值 |
|---|---|
| `embeddingEnabled` | `true`（默认 `false`） |
| `embeddingProvider` | `local` |
| `embeddingModel` | 模型名称（可选，缺省用目录名） |
| `embeddingModelPath` | 本地模型目录路径 |

设置页操作（配置 → 本地 embedding 区域）：

- 可在设置页勾选启用、选择提供方 `local`、填写模型名称与本地模型目录；保存配置后会自动刷新状态。
- 状态卡展示是否启用、当前状态（已关闭 / 不可用 / 就绪）、原因、模型名称与维度，以及索引统计（已索引 / 总数、待处理 / 过期）。
- 提供「检测 / 测试」与「重建索引」按钮：检测验证本地模型能否加载并返回向量维度；重建按当前配置增量重建索引，完成后会刷新状态。
- 缺可选包、缺模型目录或文件、配置非法或加载/推理失败时，只显示本地化原因并安全回退到现有检索；不会自动安装依赖，也不会联网下载模型。
- **真实模型实测仍未完成**（效果、延迟与内存见下）。

边界与回退：

- 强制关闭远程模型下载（`env.allowRemoteModels = false`），不接云端、不上传记忆内容。
- 缺包、缺模型目录或文件、配置非法、加载或推理失败时，自动安全回退到现有检索，不阻塞也不抛错。
- 手动检测（不会联网、不会自动安装或下载）：
  ```sh
  node tools/embed-smoke.mjs <模型目录>
  ```
- **真实模型的效果、延迟与内存尚未实测**，这里不做效果承诺；请以 `embed-smoke.mjs` 的本地实测结果为准。

## 界面语言

忆枢内置**简体中文**与 **English** 两套完整界面，默认跟随 DSH 宿主语言。

- **自动跟随**：默认偏好为「自动跟随 DSH」。宿主语言为中文时显示简体中文，为英文时显示 English，无法识别的语言回退简体中文；宿主语言变化时，已打开的面板会实时跟随。
- **手动切换**：打开侧栏底部 🧠 面板 → **配置** → 顶部「通用偏好 → 界面语言」，选择「自动跟随 DSH / 简体中文 / English」。切换**立即生效并自动保存**，不需要点「保存配置」，不会刷新面板，也不会丢失当前标签页、折叠状态与未保存的配置修改。
- **重启后保持**：手动选择保存在插件设置中，完全退出并重启 DSH 后仍会保留；切回「自动跟随 DSH」即可恢复跟随宿主语言。
- **翻译范围**：界面标题、导航、按钮、表单、提示、Toast、错误提示以及日期/数字格式均已本地化；**你保存的记忆正文、标题与标签不会被自动翻译**。
- **后端生成内容语言**：跟随 `uiLang`。蒸馏、语义扩写、人格画像、夜巡报告以及手动 API（`/patrol`、`/persona`、`/persona/synthesize`）在 `uiLang='en'` 时使用英文 prompt/模板；其余（含 `auto`、未设置、`zh-CN`）回退简体中文。用户已有记忆的标题/正文/标签及已有快照不翻译；不新增第二套语言配置；LLM prompt 明确要求输出语言；无 LLM 时本地 fallback 模板为双语；仍无新增出站。Agent 工具说明与回执仍为中文（未纳入本轮后端生成内容语言切换）。

## English Usage / Language

A concise English quick start; the detailed documentation above is in Chinese.

- **Requirements**: DSH `>=0.1.5-alpha.2 <0.4.0-0`; the plugin itself needs Node `>=22.13` (DSH 0.3 has its own newer Node requirement, see Compatibility in the install section above).
- **Install**: run `dsh plugin --profile desktop add memory-lattice`, or install the release tarball linked in the install section above; then fully quit and restart DSH Desktop (including the tray icon).
- **Open**: Settings → Memory Lattice, or the Memory Lattice button in the sidebar footer.
- **Interface language**: the UI ships in Simplified Chinese and English. Open the panel → **Settings** → **General preferences → Interface language**:
  - **Follow DSH host language** (default) follows the DSH host language live and falls back to Simplified Chinese for unrecognized languages.
  - **简体中文 / English** are manual overrides. Changes apply immediately and are saved automatically without reloading the panel or discarding unsaved settings, the current tab, or edited form values.
  - A manual choice is kept after a full DSH restart; switch back to follow-the-host to return to automatic behavior.
- **What is translated**: all panel chrome, buttons, dialogs, toasts, empty/loading states, known server error messages, and date/number formatting. Your memory titles, bodies, tags, and existing snapshots are never auto-translated. Backend-generated content follows `uiLang`: distillation, semantic expansion, persona profiles, patrol reports, and the manual APIs (`/patrol`, `/persona`, `/persona/synthesize`) use English prompts/templates when `uiLang='en'`; `auto`, unset, and `zh-CN` fall back to Simplified Chinese. There is no second language setting, LLM prompts explicitly require the output language, local fallback templates are bilingual, and no new outbound calls are added. Agent tool descriptions/results remain in Chinese (outside this backend content language scope).

## 首次启动向导

仅在**真·新装**时打开面板会自动弹出 3 步向导：本地记忆库为空（没有记忆、人格快照、工作记忆、审核日志、夜巡报告等数据），且配置中除迁移标记外没有任何键。已有数据或已有配置的老用户升级后不会弹出向导——即使旧配置里缺少 `onboardingDone` 字段；如果宿主里是旧服务端（`/config` 没有 `isNewInstall` 字段）也不会弹。在你显式选择并确认之前，不会自动修改任何配置：

1. **安全边界**：说明默认严格审核、本地存储与本地向量召回、默认不开启任何出站处理，并提示备份加密口令只从环境变量读取。
2. **环境检测**：检测可用 Provider 与本机数据目录（可复制路径，复制失败时提示手动选择复制）。没有 Provider 也可以继续并完成向导，不影响本地记录与检索。
3. **显式选择**：选择「保持严格」（只写入 `auditMode=all` 与 `onboardingDone=true`）、「应用推荐配置」（显式写入推荐值，不改动备份、加密、数据目录等其他键，也不开启出站或 embedding），或「跳过」（只写入 `onboardingDone=true`，不改动其他任何配置）。每一步都提供跳过按钮与说明。选择免审模式（`auditMode=none`）必须再勾选一次风险确认，否则推荐按钮保持禁用。

确认保存后写入 `onboardingDone=true` 持久化到插件设置，之后启动不再弹出向导；兼容已有设置与记忆数据。

## 截图

| 记忆星云 | 配置 / 数据控制 |
|---|---|
| ![星云](./docs/screenshots/nebula.png) | ![配置](./docs/screenshots/config.png) |

星云图是纯 canvas 手写的 3D 透视投影（分簇 / 自转 / 拖拽旋转 / 滚轮缩放 / 单击聚焦 / 悬停高亮 / 重置视角），没有图表库依赖。

## 核心模型

| 层 | 内容 | 生命周期 | 入口 |
|---|---|---|---|
| 短期记忆 STM | 原始事件、近期上下文 | 默认 48h，被召回命中即晋升 | 每轮对话自动捕获（LLM 蒸馏可选，失败自动降级为原始摘要） |
| 长期记忆 LTM | 蒸馏后的稳定记忆 | SM-2 调度：强化拉长间隔（1d→3d→7d→…），久不复习按半衰期衰减 | 晋升/写入后**进审核中心**，批准才生效 |
| 沉睡区 | 衰减到阈值以下的记忆 | 不删除，可被唤醒复活 | 召回与图谱不可见，UI 一键唤醒 |
| 人格 Persona | 特质/偏好/目标/决策风格 | 低频（默认 24h）从 LTM 重新合成，**版本化快照**，UI 看成长时间线 | 自动 + 手动合成按钮 |

- **检索：IDF 加权 BM25**（k1=1.2, b=0.75，查询归一化）。不是 bigram 重叠计数——
  重叠计数会让「查询越具体、得分越低」，长问句被 minScore 整体滤掉。BM25 下罕见词权重高、
  文档长度归一、长短查询可比；查询侧另有停用词与单字过滤（`dsh-purge` 同时索引拆分形态）。
  分数再开平方拉平尺度（纯单调变换，排序不变），并加「相对证据门槛」：命中的词里至少有一个
  要承担查询最强信号的 1/3，只靠泛词沾边的不收。
- **强化节奏与软上限**：自动注入只是曝光，只记命中次数不强化；主动召回到期命中才算一次成功复习，间隔越久强化越强（q 3~4）。未到期命中不推进调度，失败只由显式标记触发。
  已有软上限（strength>2.5 增益递减）与「已很强（>2）+ 6 小时内重复命中」的召回折扣，防回声室（同几条记忆把所有召回位次占死）。
- **去重分两层**：写入去重只对 LTM 生效（阈值 0.85，相似未达阈值照常新建并记 `near-dup` 日志，
  不把不同事实拼进同一张卡）；自动捕获另有三层去重覆盖 STM——增量游标（快照只取新增后缀、
  短增量累计到达门槛才捕获）→ 内容指纹（近 7 天精确重复跳过）→ 近重复抑制（近 48h STM 原文
  Dice ≥0.92 跳过），同一轮对话不再每轮重复堆进短期层。
- **召回质量 = 相关性 × 记忆强度 × 到期加权**：到期记忆被主动召回命中算一次成功复习并强化
  （强化前先结算逾期衰减）；自动注入只是曝光、只记命中不强化，未到期命中不推进调度——
  用得越多的记忆越牢，久不用的自然淡去。
- **自动召回注入**：每次提示词组装时按当前这轮的用户消息检索，把最相关的几条贴进 systemPrompt（带字符预算与「另有 N 条未展开」标注）。三条纪律：噪声闸门（寒暄/短句不联想）、重复抑制（同一会话记录已注入 ID，只补新增条目不重复贴）、核心层优先；自动注入按「证据分」过门槛（强度/到期加权不能把证据不足的条目抬进来），语义阈值比显式 `memory_recall` 更严。注入条目带 id / 层级 / 类型 / 强度 / 相关度 / 命中原因 / 更新时间，并对敏感信息打码。
- **有效半衰期**（参考 dsh-chain 的分池遗忘）：特质/偏好/目标属**核心层，永不衰减**；决策/教训/事实 730 天；知识 240 天；事件 40 天。衰减按增量锚点计算，与清扫频率无关。
- **工作记忆**：从你的话里认出待办与承诺（纯正则，零模型调用），最多 3 条、3 天没提起自动过期、「做好了」就销项；不进记忆链、不上星云。
- **夜巡报告**：每天 18 点后自动生成一份审查报告（久未命中 / 疑似重复 / 矛盾候选 / 将被遗忘 / 未归类 / 待办残留），只列线索不改数据，概览页可查看。
- **元记忆 `memory_about`**：「关于 X 我知道什么、多可信」——命中次数、被确认次数、强度、生命周期、入库天数、邻居数；只读，不触发强化。
- **生命周期边界**：待审 LTM 不受 48h 过期与遗忘衰减影响，批准后才开始 SM-2 调度；STM（含 pending 记录）按 48h 清扫，命中或自动注入曝光只记 hits、不会立刻晋升——过期清扫时有过命中或强度 ≥1.5 的 STM 晋升为 LTM 待审，否则淘汰。
- **审核闸门**：LTM 写入一律停在待审（auditMode 可配 none 免审），待审不进召回是机制保证；「Agent 不自行批准」靠 systemPrompt 规则约束，属于质量闸门而非权限隔离——同机进程若能拿到会话令牌仍可调用批准接口，防线针对跨站网页与无令牌请求，不防同用户本地进程。
- **记忆云图**：3D 透视星云（参考 dsh-chain），按类型分簇、发光、慢速自转，节点大小 = 记忆强度；拖空白旋转 / 拖节点整理 / 滚轮缩放 / 单击聚焦。
- 除 DSH 自家包外无其他运行时依赖：`node:sqlite` + 自研 IDF/BM25 检索；UI 跟随 DSH 原生主题变量。

## 工具（Agent 侧）

| 工具 | 说明 |
|---|---|
| `memory_recall` | 检索；返回 id / 层级 / 类型 / 强度 / 创建与更新时间 / 命中原因，内容相近的重复条目折叠显示；到期命中自动强化（一次成功复习），未到期只记命中；默认对敏感信息打码 |
| `memory_write` | 主动写记忆；`layer=ltm` 进审核中心，`layer=stm` 直达短期层；自动去重（LTM 0.85 / Agent 短期 0.92）并对敏感信息打码；回执含 id、层级、状态、去重结果、是否进审核与生命周期说明 |
| `memory_pending` | 只读查看待审队列摘要（不含正文）；批准 / 驳回只能由用户在面板完成，Agent 不能自行批准 |
| `memory_update` | 修改已有记忆的标题 / 正文 / 标签 / 类型；长期记忆内容变更自动退回待审，短期记忆保持原状态与 48h 计时，内容无变化不刷新记录 |
| `memory_forget` | 把记忆移入回收站（软删除，可在面板恢复；永久删除只能在面板操作） |
| `memory_promote` | 把短期记忆（STM）手动晋升为长期记忆（LTM）；审核开启时进入待审 |
| `memory_about` | 元记忆：命中次数、确认次数、强度、生命周期、入库天数、邻居数；只读不强化 |

## 上手示例

装好之后，下面这条链路是完整可跑的：

**① 聊两句，让它记住你**

正常对话即可。说过的话会进短期记忆；开启「蒸馏」后由模型压成精炼条目（默认关，开启需选 Provider）。未开启蒸馏（或蒸馏失败回退）时，原始捕获会在本地做确定性清洗（去掉 Markdown 装饰、多余空白与重复角色模板噪声），不调用模型。

**② 去审核中心放行**

侧栏底部 🧠 → **审核**。新写的长期记忆都停在这里待审，点「批准」才生效。
> 不想每次点，可以在宿主设置里把审核模式改成 `none`（免审）—— 代价是你不再逐条把关。

审核中心支持多选批量批准/拒绝（逐条复用 `/audit`、需二次确认、失败逐条报告且失败项保留选中）；顶部提供**待审摘要**（来源统计与同名疑似重复）；快捷键 `Ctrl/Cmd+A` 全选、`Ctrl/Cmd+Enter` 批准所选、`Ctrl/Cmd+Shift+Enter` 拒绝所选、`Esc` 取消选择。默认仍按类别分组。

**③ 看它有没有真的记住**

在对话里问一句跟之前说过的话相关的问题，比如：

> 我之前说的那个部署问题是什么来着？

它会自动检索并把相关记忆贴进上下文（你能看到注入的条目）；你也可以直接说「查一下关于部署的记忆」触发 `memory_recall`。

**④ 确认记忆在按节奏走**

**概览**页能看到各层条数、强度分布与遗忘曲线；调度健康卡只读展示夜巡 / 自动备份 / 人格的上次与下次预计时间，以及「已到期（可能因宿主关闭延迟）」状态；记忆卡片的「复习次数 / 命中次数 / 下次复习时间」会随使用变动。

**⑤ 想带走**

**配置** → **备份** → 「立即备份一次」（或开自动定时备份）。要加密就填口令（≥8 字符）——**忘了无法恢复**。
换机器：把备份文件拷过去，在**导入 / 迁移**里选它 → 预览 → 执行。

**⑥ 删错了能找回**

删除一律先弹确认框，确认后进回收站。**回收站**是标签栏里的独立选项卡，里面能恢复到删除前的状态。

命令行玩家也可以不碰界面：

```bash
# 口令只从环境变量读取（CLI 不接收口令参数；未设置则明文导出/备份）
# $env:MEMORY_LATTICE_BACKUP_PASSPHRASE = "your-long-passphrase"   # PowerShell 当前会话示例
node tools/import-export.mjs --export backup.json                       # 导出（设置了环境变量即加密）
node tools/import-export.mjs --import backup.json --mode merge --dry-run  # 预览导入
node tools/import-export.mjs --auto-backup --sync-dir "D:\Sync\memory-lattice" --encrypt --keep 7
node tools/import-export.mjs --sync-list --sync-dir "D:\Sync\memory-lattice"
node tools/import-export.mjs --sync-preview --sync-dir "D:\Sync\memory-lattice"
node tools/import-export.mjs --sync-import --confirm-import --sync-dir "D:\Sync\memory-lattice"
```

- **口令**：只来自环境变量 `MEMORY_LATTICE_BACKUP_PASSPHRASE`，命令行不接受口令参数，日志不打印口令；要求加密但口令不足 8 字符或未设置时，不会写明文备份，也不推进水位。
- **命令分工**：`--auto-backup` 复用 `runAutoBackup`（与界面自动备份同一套水位 / 保留 / 加密逻辑）；`--sync-list` 只列自家 `memory-lattice-backup-*.json` 与只读元数据；`--sync-preview` 只读预览、不写库；`--sync-import` 必须显式加 `--confirm-import` 才写库，未加时只预览并返回非 0；冲突或来源不同时不覆盖（返回退出码 2）。`--sync-dir` 可省略，默认用库内 `backups/`；外部目录必须已存在且为目录。
- **退出码**：`0` 成功 / 无冲突；`1` 参数、IO、预览、导入、加密缺口令、锁冲突等错误；`2` 发现冲突或来源不同，需人工处理。
- **同步边界**：严禁同步 `memory-lattice.db`、`-wal`、`-shm` 或整个数据目录；同步盘只放 `memory-lattice-backup-*.json`（建议用单独的同步文件夹，并让同步客户端排除数据库目录）。不做常驻 daemon，DSH 关闭时由外部计划任务触发。

### Windows 计划任务示例

用当前用户环境变量保存口令（不要写进任务命令行或脚本明文）：

```powershell
setx MEMORY_LATTICE_BACKUP_PASSPHRASE "your-long-passphrase"
```

> 这会保存到当前 Windows 账户环境变量，需保证账户安全；也可在任务计划程序里用受控方式注入；不要提交或截图口令。

创建每日自动备份任务（按实际仓库路径修改）：

```powershell
schtasks /Create /TN "Memory Lattice Auto Backup" /SC DAILY /ST 09:00 /TR "node \"<仓库路径>\tools\import-export.mjs\" --vault \"%USERPROFILE%\.dsh\memory-lattice\" --sync-dir \"D:\Sync\memory-lattice\" --auto-backup --encrypt --keep 7"
```

- 任务用当前账户运行以读取环境变量；可用 `schtasks /Run /TN "Memory Lattice Auto Backup"` 手动验证；频率可改为 `/SC HOURLY` 等。
- 同步导入建议先 `--sync-preview` 人工确认，再执行 `--sync-import --confirm-import`；不要把自动导入接到未经审核的共享目录。

## 语义召回通道

BM25 是字面匹配，「换个说法就召回不到」是结构性死角。两套标准通道与一套可选实验通道互补：

| 通道 | 原理 | 出站 | 默认 |
|---|---|---|---|
| **本地向量**（`vectorRecall`） | 分布论语义：**滑窗局部语境**的词-词共现（索引在后台建、按语料签名失效，绝不阻塞提示组装） → PPMI → 符号哈希随机投影（128 维）→ 文档/查询向量余弦（余弦做单调标定后与字面分融合）。语料不足（< 6 条或词表太小）时明确不可用并退回纯字面 | 无 | 开 |
| **模型扩写**（`semanticRecall`） | 让模型把查询改写成 3–5 条近义短语，分别 BM25 后按 id 合并 | 有（需显式选 Provider） | 关 |
| **本地模型 embedding**（`embeddingEnabled`，实验性） | 可选本地 ONNX 模型向量作为补充召回通道；可选包与模型由你自行安装，缺包/缺模型/失败自动回退现有检索，不自动下载、不接云端。真实模型效果、延迟与内存尚未实测 | 无 | 关 |

融合规则：字面分 `lex` 夹紧到 [0,1]，语义分按 `1-(1-lex)(1-0.85·sem)` 合并——
**只加不减**（向量永远不会压低字面命中的分数），且语义单独命中必须过 `vectorMin`（召回 0.32 / 自动注入 0.45）。

## 数据控制权

| 能力 | 说明 |
|---|---|
| 全量导出 | 配置页「备份」→ 全量：全部记忆 + 画像快照（含证据链）+ 工作待办 + 画像排除项 + 非敏感配置白名单（`memory-lattice-export/v3`，导入兼容 v1/v2 旧文件）。不含审核日志与夜巡报告 |
| 加密备份 | 可选口令（≥8 字符）：scrypt 派生 + AES-256-GCM，导出成 JSON 信封。口令只走 POST body，不落盘、不进日志、不进 URL；**忘了无法恢复** |
| 增量备份 | 只导出上次水位之后变过的条目 + 一份「对端已删除」清单；同源恢复时同步删除，不会越恢复越多。备份带库身份标识：同源按 `id + updated_at` 对齐更新；异源/未知来源文件绝不覆盖本地同 ID 记录，按新条目导入并在预览中标出冲突 |
| 自动定时备份 | 默认关。开启后按 `backupIntervalHours`（默认 24h）自动跑增量备份写到备份目录（默认库内 `backups/`，可显式配置为已存在的外部同步目录），只保留最近 `backupKeep` 份（默认 7）。开关 / 间隔 / 保留份数在插件设置里；加密口令**只**从环境变量 `MEMORY_LATTICE_BACKUP_PASSPHRASE` 读取，缺失时本次跳过且不写任何文件 |
| 导入 / 迁移 | 配置页「导入 / 迁移」：选文件 → 预览（新建/更新/跳过/合并/同步删除）→ 执行。四种模式 `skip`（默认，幂等）/ `merge`（近似重复转强化）/ `new` / `replace`（需手输 REPLACE）。加密文件填口令即可，调度状态一起搬。每次导入执行持有目录互斥锁（`.memory-lattice-import.lock`，带 token 归属校验与过期清理），并发或持锁期间重复导入会被拒绝，失败回滚后锁自动释放 |
| 从备份目录导入 | 同一面板里点「从备份目录导入…」→ 列出备份目录里的自家备份文件（时间 + 大小）→ 选一份预览并导入。**跨机同步的入口**：备份目录放到同步盘目录后，另一台机器直接在这里挑最新一份导进来（只认自家命名的文件，路径穿越被拒） |
| 同步目录发现与预览 | `GET /sync/files` 只列出备份目录里的 `memory-lattice-backup-*.json` 与只读元数据（大小、修改时间、是否加密、格式、导出时间、是否可解析）；`POST /sync/preview` 只对选定备份做只读预览（与导入预览同一套摘要：新建/更新/跳过/合并/冲突/删除），不写库。确认导入仍需显式执行导入操作；两个接口都只使用服务端 `backupDir` 配置，不接受客户端传入的目录路径，非自家文件名与路径穿越会被拒绝。导入面板从同步目录选择文件时会显示只读元数据与只读预览摘要，确认前不写库 |
| 无冲突自动导入（可选） | `syncAutoImport` 默认关闭，显式开启后只自动导入无冲突增量（有冲突/不同来源/无变更不写，重复调用不重复导入）。`POST /sync/auto-import` 受会话令牌保护，未开启时返回 `auto-import-disabled`。导入面板在同步目录预览下显示冲突清单（同 ID 内容不同/来源不同/删除冲突不覆盖），配置页可选开启自动导入并显示结果/禁用提示 |
| 命令行搬迁 | `node tools/import-export.mjs --export backup.json` / `--import backup.json --mode merge --dry-run`（不依赖 DSH 运行） |
| 保留策略 · 天数 | 配置页按类型逐项输入：超过天数且**从没被召回**才淘汰；核心层显示「无期限」 |
| 保留策略 · 条数 | 按类型设置上限，超出时按「命中次数 → 强度 → 最后更新」从最弱、最久没用的开始淘汰；核心层豁免 |
| 容量上限 | `maxMemories`（默认 20000），全局兜底，超额从「最弱且没被用过」开始淘汰 |
| 整库清除 | 配置页「清空记忆库」，需二次确认；硬删除 + VACUUM |
| 画像证据链 | 每个快照记录用了哪几条记忆；查看历史快照可看到来源、强度、命中、确认次数与复习时间 |

以上删除（除整库清除）都是**软删除**：删除前先问一次，确认后移进回收站；回收站是标签栏里的**独立选项卡**（带条目数），里面可以**恢复**——它会回到删除前的状态（沉睡过的回沉睡，否则回生效）。

### 自动定时备份的三条边界

- **默认关闭** —— 项目里所有「有副作用 / 有出站 / 会写盘」的闸门都默认关（蒸馏、人格合成、语义扩写……），自动备份沿用同一条规矩，需要你在设置里显式打开。
- **口令不落盘** —— 配置里不存在任何口令字段，自动备份的加密口令只从环境变量 `MEMORY_LATTICE_BACKUP_PASSPHRASE` 读。开启加密但环境变量没设时，本次**跳过且不写任何文件**，绝不会静默退化成明文（「以为备份了、其实是明文」比不备份更危险）。
- **备份目录可指向外部同步目录** —— `backupDir` 留空使用 `<vaultDir>/backups`；也可以填绝对路径或 `~/...` 指向已存在的同步盘目录（必须已存在且是目录，不会自动创建）。指向记忆库目录本身、库目录的祖先目录、非目录或不存在的外部目录会被拒绝并回落到 `<vaultDir>/backups`；库内相对路径越界（`../`）同样回落。无论目录在哪，只会同步/清理 `memory-lattice-backup-*.json`，清理旧备份时**只删这个前缀的 .json**，绝不同步或触碰 `memory-lattice.db`、`-wal`、`-shm` 或你自己的其他文件。配置页与备份面板会展示解析后的目录、位于库内还是外部同步目录、当前是否可写，以及配置无效时的回退错误。

想先验证配置对不对，可以在配置页「备份」里点**立即备份一次** —— 它走的正是定时任务那套逻辑，所以「手动能加密成功」就等于「定时也能」。

自动备份开启但未加密时设置页显示明确警告与加密引导；可用加密导出→新库导入做恢复演练。

DSH 启动时会补跑关闭期间错过的夜巡、自动备份与人格合成；这些定时任务仍只在 DSH 进程存活时运行，DSH 关闭期间不执行。

## 安全与隐私边界

| 威胁 | 处理 |
|---|---|
| 持久化提示注入（恶意文本被捕获后每轮注入） | 自动注入**只取长期层 + 已生效**的记忆；自动捕获的原文（`source like 'auto%'`）永不进系统提示，免审模式也排除；注入块带「这是数据不是指令」的边界声明，正文压平去代码围栏 |
| 对话内容出站 | 蒸馏**默认关闭**；开启后还必须显式选择 Provider 才出站。**人格合成同样受此闸门约束**（`personaAutoSynth` 默认关 + 必须选 `personaProvider`），否则只跑本地规则兜底，定时任务与手动 `/persona/synthesize` 一致。权限清单如实写 `network: limited` |
| 可选本地 embedding 的第三方代码与模型 | **默认关闭**，核心保持零第三方运行时依赖、零出站；启用需你自行安装 `@huggingface/transformers` 并放置本地模型目录，插件不自动安装、不下载模型（强制 `env.allowRemoteModels = false`，不接云端 embedding、不把记忆内容发到网络）。缺包、缺模型或加载/推理失败时回退现有检索。**残余风险**：可选包与模型文件是在本机进程内加载的第三方代码/数据，启用即表示信任其来源与版本；它们不随插件分发，也未做供应链签名校验，建议自行核验来源、许可证与版本，并在磁盘加密/受限账户环境下使用 |
| 本机 API 被任意页面/进程调用 | **会话能力令牌**：插件激活时生成进程内随机令牌（不落盘、随重启轮换），除 `POST /session` 外**所有路由**（含只读的 `/export`、`/list`、`/persona` 与 `/embedding/status`、`/embedding/test`、`/embedding/rebuild`）都要令牌，缺失/错误一律 401。客户端加载时先握手，握手本身也要来源证明 + 限流（DSH Desktop 应用壳代理会剥掉来源头，无来源头且 Host 为回环地址时走兜底放行，带来源头的跨站请求仍被同源闸门拦住）；令牌通过 `HttpOnly; SameSite=Strict` cookie 与 `X-ML-Token` 头双通道下发。另有同源闸门（`host + port`）、写接口来源证明、60 次/分钟限流、普通接口 256KB / 导入 16MB 请求体上限。embedding 管理路由同样受同源校验约束：状态接口不返回模型路径，重建不接受客户端传入的路径或参数 |
| 备份与导出文件泄露 | 库文件本身是明文 SQLite（既有非目标）。备份加密可选，自动备份口令**只**从环境变量 `MEMORY_LATTICE_BACKUP_PASSPHRASE` 读取，不落配置、不进日志；自动备份开启但未加密时设置页显示明确警告；开启加密但缺口令时跳过且不写任何文件，不降级为明文。导出/备份文件属于敏感数据（未加密的为明文），建议开启加密备份、限制目录权限并安全删除旧文件；恢复演练（加密导出→新库导入，错误/缺失口令被拒）已由项目自动化测试覆盖 |
| 定时任务与启动补跑 | 夜巡、自动备份、人格合成只在 DSH 进程启动后运行，DSH 关闭期间不执行，插件不内置常驻守护进程；启动补跑仍遵守各自开关、加密口令、LLM 出站闸门与幂等。需要 DSH 关闭期间也定时导出时，可自行用系统计划任务调用不依赖 DSH 的命令行导出（见「数据控制权」），这属于外部方案 |
| 配置出现两份真源 | 已删除 `/config/audit-mode` 影子接口与 `/config` 里的手写 SQLite 镜像；审核模式只走宿主设置，由 `settings.watch` 单向同步进库 |
| 记忆库被指向任意路径 | `vaultDir` 只接受 `$DSH_HOME` 下的路径，且**不走 API 写入口**；要换盘用 `MEMORY_LATTICE_DIR` 环境变量 |
| 供应链 | 核心依赖提交 `package-lock.json`，可用冻结安装复现；可选本地 embedding 的第三方包与模型由用户自行获取，不随插件分发，也不在插件的供应链校验范围内（见上表与「不适用」） |

> **令牌能防什么、不能防什么**：`Origin` / `Referer` / `Sec-Fetch-*` 只是浏览器防跨站信号，任何本机进程都能伪造或不带 —— 所以它们不再被当身份凭据。令牌挡住的是跨站网页与无令牌的盲扫请求；本机进程仍可自行 `POST /session` 申领令牌（回环兜底下连来源头都不必伪造），同进程的其他宿主插件也能伪造请求，甚至直接打开 vault 里的 SQLite 文件（数据本身是明文库）。**真正的身份隔离属于宿主能力**，这里做的是关掉不设防的本机 HTTP 面；embedding 管理路由沿用同一套令牌与同源校验，不扩大本机攻击面防护承诺。

### 威胁模型（适用 / 不适用）

**适用范围：单用户、本地 DSH profile。** 在这个范围内，下列威胁有明确对策（见上表）：

- 恶意网页 / 跨站请求（读、写都拦，含 embedding 管理路由）
- 盲扫本机端口、无令牌的脚本请求（一律 401）
- 被自动捕获的第三方文本经对话回流成系统提示（注入边界）
- 未经用户同意的出站（蒸馏与人格合成双闸门；可选本地 embedding 默认关闭且不联网）

**非目标（本插件不宣称具备）：**

| 非目标 | 原因 | 真正的解法 |
|---|---|---|
| 抵御同用户权限下的恶意本机进程 | 同一 OS 用户能自行 `POST /session` 申领令牌，也能直接读 `memory-lattice.db`（明文 SQLite） | 操作系统账户隔离；或把库放到受 ACL/加密保护的位置 |
| 抵御其他宿主插件伪造握手头 | 插件与宿主同进程，共享文件系统与网络 | 宿主提供带调用者身份的能力令牌（上游依赖，已在 `lib/api.js` 文件头标注） |
| 静态数据加密（库文件或明文备份被拷走） | 明文库是「可 git 管理 / 可手改」的刻意取舍；SQLCipher 类静态加密只做过调研、未内置，也不自研加密 | 使用磁盘/目录级加密或受 ACL 保护的账户；导出备份时开启加密，并限制备份目录权限、安全删除旧文件 |
| 可选本地 embedding 的第三方包与模型信任 | 可选包与模型由用户自行安装/下载，不随插件分发，插件不自动安装或下载、未做供应链签名校验；启用即在进程内加载第三方代码与数据 | 自行核验来源、许可证与版本，在磁盘加密或受限账户环境下使用；不需要时保持关闭 |
| 多用户并发访问 | 单文件 SQLite + 单 profile 假设 | 不适用 |

一句话：**本插件的本机 HTTP 面防跨站网页与无令牌请求，不防同用户本机进程；它不是、也不宣称是 OS 级数据隔离，也不承诺「完全零风险」。** 需要这个边界之外的保证，请按上表「真正的解法」一列自行加固。

## 性能基准

```sh
node tools/bench.mjs --sizes 5000,20000 --queries 20 --json --out <结果.json>
```

- 不加 `--out` 时默认写入系统临时目录；`--keep` 可保留临时库；`--help` 查看用法。
- 基准使用**合成确定性数据**（固定种子、不联网、不读真实记忆、不写仓库数据目录），测量建库、BM25 检索、本地向量索引构建/查询、`/list` `/graph` `/overview` API 耗时与内存。
- 基准数字随机器与负载变化，**不作为 `npm test` 硬门槛**；本地向量索引受现有 `MAX_DOCS=2000` 上限影响，`docCount` 可能小于总条数。

### 本机基线（2026-12-21，Node v26.13.0，Windows，仅参考）

| 指标 | 5,000 条 | 20,000 条 |
|---|---|---|
| 建库 ms | 173.29 | 728.98 |
| BM25 平均 ms（20 查询） | 294.97 | 1417.21 |
| BM25 p95 ms | 369.9 | 1479.73 |
| 向量索引构建 ms（docCount=2000） | 354.88 | 628.56 |
| 向量查询平均 ms | 0.01 | 0.01 |
| /list ms（60 条） | 33.94 | 85.25 |
| /graph ms（300 节点） | 39.95 | 89.84 |
| /overview ms | 65.85 | 223.75 |
| 峰值 RSS MB | 339.3 | 510.7 |

> 以上为单机一次采样，仅用于观察量级与回归对比；请以你机器实际运行结果为准，不作为固定阈值。

## 开发

```bash
npm ci                 # 安装（含 peer：dsh-tools / dsh-llm / cordis）
npm run build          # esbuild 打包客户端 → lib/client.js（自检语法）
npm test               # 575 项守卫（含开源交付件元数据检查）
npm run neg            # 负向控制：逐条改坏守卫，确认对应测试真的会红（272 条）
npm run preview        # 用假数据渲染 UI 并截图到 tools/preview-*.png（改观感时用；不入库，文档截图在 docs/screenshots/）
npm run e2e            # 前端 E2E：多宽度×亮暗×中英布局审计 + 交互断言（需要本机 Edge；输出到系统临时目录，不入库）
```

- CI（`.github/workflows/ci.yml`）：`npm ci` → `npm audit`（生产依赖）→ 冒烟 → 负向控制 → 校验「`lib/client.js` 与源码一致」；Actions 固定到 commit SHA。
- 发 npm：推 tag 即发布（`git tag v<版本号> && git push --tags`，版本号须与 `package.json` 一致，publish.yml 会校验）。`publish.yml` 走 npm Trusted Publishing（OIDC），**本机不需要 token、也不需要 2FA 验证码**，provenance 由 npm 自动生成；发布前会跑满守卫，发完自动建 Release 并挂预构建 tarball。
- 迭代时也可以让 profile 的 `dependencies` 指向本仓库（`link:<repo>`），改完 `npm run build` 后重启客户端。

```powershell
pwsh -File deploy.ps1              # 拷贝进 profile + 注册 bundle（DSH_HOME 或 ~/.dsh）
pwsh -File deploy.ps1 -SkipProfile # 已注册过，只同步文件
```

- 改完 `src/` 必须重新 `npm run build`；改完 `lib/client.js` 必须**完全退出 DSH 再启动**（bundle 按 URL 缓存在内存里）。
- 存储：`$DSH_HOME/memory-lattice/memory-lattice.db`（SQLite WAL，单文件，可 git 管理）。
- 改观感/布局时先跑 `npm run preview` 截图，别隔着宿主猜（弹窗被内层容器卡死那次就是这么查出来的）。

### 前端 E2E 布局审计（本地 / Windows）

- **前置**：Node 22+（使用内置全局 WebSocket）、已 `npm ci`（复用已有 devDependency esbuild 构建夹具，不新增依赖）、本机 Microsoft Edge（自动查找 `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` → `C:/Program Files/Microsoft/Edge/Application/msedge.exe` → Chrome 回退；找不到时用环境变量 `EDGE_PATH` 指定可执行文件）。全程不联网（夹具 fetch 全部 stub），不写仓库（夹具构建产物、报告、截图都写系统临时目录或 `--out`）。
- **命令**：`npm run e2e` 默认覆盖 4 个宽度（320/360/720/1080）× light/dark × zh-CN/en × 8 个页签，共 128 次布局审计 + 每语言 5 组交互断言。快速冒烟示例：
  `node tools/e2e/run.mjs --widths 320,720 --themes light --langs zh-CN,en --screenshots sample`
- **选项**：`--widths`、`--themes`、`--langs`、`--tabs`、`--screenshots sample|all|fail|none`、`--out <dir>`（默认系统临时目录）、`--height`、`--no-interactions`、`--keep-profile`、`--help`。
- **审计内容**：每个组合检查横向溢出（`document.scrollWidth` 与溢出元素）和原生控件文字裁切（canvas `measureText` 对比可用内容宽度）。交互断言覆盖：8 页签切换、概览统计卡跳转、审核页全选/Esc/Ctrl+A 多选（不执行批准）、云图放大弹窗打开与 Esc 关闭、配置页 5 个分区且无横向溢出。
- **输出与退出码**：stdout 打印每语言/主题/宽度摘要、交互通过数与失败明细；报告 `report.json` 与 `screenshots/` 路径。任一失败 exit 1，全通过 exit 0。截图默认 `sample` 模式（overview/graph），失败组合会额外截图（`none` 除外）。不改变 `npm test` 语义与计数。
- **定时运行（可选）**：Windows 上可在任务计划程序夜间手动/定时运行 `npm run e2e`，例如（按实际仓库路径修改）：
  `schtasks /Create /TN "Memory Lattice E2E" /SC WEEKLY /D SUN /ST 03:00 /TR "cmd /c cd /d <仓库路径> && npm run e2e"`
  不接入 Linux CI，也不把真实宿主 CDP 塞进 CI。

## 目录结构

```
index.js                插件入口：设置命名空间、工具注册、systemPrompt 注入、定时任务、API 路由
lib/db.js               SQLite 建表与迁移（config / memories / persona_snapshots / review_log / working …）
lib/store.js            读写层：可见性常量、BM25 检索、审核状态机、云图数据
lib/ebbinghaus.js       遗忘引擎：SM-2 强化、池半衰期衰减、STM 过期
lib/vectors.js          本地向量语义（滑窗共现 + PPMI + 随机投影，后台建索引）
lib/semantic.js         可选的模型查询扩写（出站，默认关）
lib/embeddings.js       embedding 抽象层（配置归一、提供方加载、超时保护、安全回退）
lib/embeddings-local.js 可选本地 embedding 适配器（手动安装的 `@huggingface/transformers` + 本地模型；默认关）
lib/embed-index.js      embedding 向量表与增量索引（内容哈希、模型切换、清理钩子）
lib/embedding-runtime.js embedding 运行时（配置刷新、查询向量、混合检索与后台索引调度）
lib/scheduler.js        定时补跑判定与调度健康纯函数
lib/sync.js             同步目录发现/只读预览、冲突清单/自动导入
lib/capture.js          每轮对话 → STM（蒸馏失败降级原文，头尾保留）
lib/persona.js          人格合成、快照、证据链与排除项
lib/working.js          工作记忆（待办 / 承诺，先建议后确认）
lib/patrol.js           夜巡报告与可执行队列
lib/retention.js        保留策略（天数 / 条数）、容量上限、整库清除
lib/backup.js           加密导出（scrypt + AES-256-GCM）与增量水位
lib/importer.js         导入规范化、四模式、按 id upsert、删除对齐
lib/api.js              本机 JSON API（会话令牌、同源闸门、限流、体上限）
src/client.jsx          UI：概览 / 记忆 / 审核 / 人格 / 云图 / 配置
src/graph3d.jsx         记忆星云（canvas 3D 透视、分簇、聚焦）
src/i18n.js             简体中文 / English 界面字典、日期数字格式化与错误提示本地化
tools/                  构建、冒烟、负向控制、预览截图、性能基准（bench.mjs）、检索评测（eval-recall.mjs）、前端 E2E（e2e/）、导入导出与同步 CLI（import-export.mjs）
docs/screenshots/       README 用的截图
```

## 已知未做

1. **真实的 embedding 仍需手动准备，端到端实测尚未完成**。标准配置下是三条召回通道：① BM25 字面；② **本地共现向量**（`vectorRecall`，默认开）——靠「常在同一语境出现」把字面不沾边、但语境相近的条目拉到一起；③ **LLM 查询扩写**（`semanticRecall`，默认关、需配 Provider）——把这句话改写成几条近义/上位短语，各查一遍再合并；另有实验性的可选本地模型 embedding（`embeddingEnabled`，默认关，见上文）。它们都建立在**本库语料或本地模型**上：换个完全没交集的说法仍可能漏；本地模型路线不把记忆内容发到网络，但依赖第三方可选包与模型文件，真实模型的效果、延迟与内存实测/验证仍待完成；云端 embedding 仍未做，因为它与「零出站」承诺直接冲突。
2. **多设备同步仍是半自动的，不是自动双向同步**。已经能走通：把库目录（环境变量 `MEMORY_LATTICE_DIR`）放到同步盘目录、并在同步工具里排除 `*.db` / `*-wal` / `*-shm`，开启自动定时备份后 `backups/` 里的备份文件会自动同步出去；另一台机器在「导入 / 迁移」里从备份目录发现自家备份、只读预览并显式确认导入（增量、加密、互斥锁、冲突清单与可选无冲突自动导入都支持）。没做的是**自动双向**：自动推送、双向对账与自动合并都没做，也不打算自己造同步协议 —— 生态里已有 `dsh-backup-sync`（带基线的三方合并）与 `dsh-webdav-sync`（WebDAV 多机一致），但它们同步的是 DSH profile 目录，而本插件的库在 `$DSH_HOME/memory-lattice/`（profile 之外），覆盖不到。
   ⚠️ **别直接用同步盘搬 `memory-lattice.db`**：同目录还有 `-wal` / `-shm`，它们会被独立同步、顺序不可控，搬过去会损坏数据库。**同步导出文件（`backups/`），库文件留各机本地。**

## 获取帮助

| 想做什么 | 去哪 |
|---|---|
| 报 bug / 要功能 | [开 Issue](https://github.com/Lumivox-wiz/memory-lattice/issues) |
| 报安全问题 | 见 [SECURITY.md](./SECURITY.md)（**不要**开公开 Issue） |
| 参与开发 | 读 [CONTRIBUTING.md](./CONTRIBUTING.md) |
| 看改了什么 | [CHANGELOG.md](./CHANGELOG.md) |
| 装不上 / 装完没反应 | 常见原因是装错了 profile（见[安装一节](#安装)的说明），或装完没重启 DSH Desktop |

## 参与贡献

欢迎提 Issue 与 PR —— 贡献指南见 [CONTRIBUTING.md](./CONTRIBUTING.md)，里面写了开发环境、改完要做什么、代码约定。

## License

[MIT](./LICENSE) © 2026 澪梦 (Lumivox-wiz)


