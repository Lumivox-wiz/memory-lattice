# Memory Lattice

[![CI](https://github.com/Lumivox-wiz/memory-lattice/actions/workflows/ci.yml/badge.svg)](./.github/workflows/ci.yml)
[![Version](https://img.shields.io/github/package-json/v/Lumivox-wiz/memory-lattice?color=blue)](./CHANGELOG.md)
[![Node.js](https://img.shields.io/badge/node-%E2%89%A522-brightgreen.svg)](./package.json)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Tested installation on DSHBase](https://dshbase.com/badges/memory-lattice.svg)](https://dshbase.com/zh/plugins/memory-lattice/)

**A memory plugin for DeepSeek Harness (DSH), built around the Ebbinghaus forgetting curve.**

Unlike a conventional memory plugin that tries to remember everything forever, Memory Lattice gives memories a lifecycle: **short-term memories expire, long-term memories are reviewed, rarely used memories fall asleep, and a persona gradually emerges from remembered evidence.**

[**简体中文文档 / Simplified Chinese**](./README.zh-CN.md)

![Overview](./docs/screenshots/overview.png)

> **Scope:** designed for a single user and a local DSH profile. See [Threat Model](#threat-model-scope-and-non-goals) for explicit security boundaries and non-goals: this plugin does not provide OS-level isolation, protection from processes running as the same user, or at-rest database encryption.

## Features

- **Forgetting with recovery:** short-term memories (STM) expire after 48 hours. Long-term memories (LTM) use SM-2 spaced-repetition scheduling (1d → 3d → 7d → …); overdue memories decay according to their pool's half-life and eventually move to a dormant archive. Dormant memories can be revived.
- **Human approval gate:** LTM writes and STM promotions enter the review center. They become active only after approval, unless the host's audit mode is explicitly configured to bypass review. The agent prompt explicitly instructs the agent not to approve its own memories; this is a quality rule, not an OS security boundary.
- **Contextual recall:** relevant, approved LTM entries are retrieved for each turn and injected into the system prompt, with an explicit “data, not instructions” boundary. Retrieval combines IDF-weighted BM25 with a local co-occurrence vector channel.
- **A persona grounded in memories:** persona profiles are periodically synthesized from LTM, with versioned snapshots, evidence trails, and one-click evidence exclusion.
- **Portable data:** AES-256-GCM encrypted exports, incremental backups, import previews, retention policies, and full-vault clearing.
- **Recoverable deletion:** deletion requires confirmation and moves entries to the recycle bin. Entries can be restored to their pre-deletion state; deletion is soft unless the vault is explicitly cleared.
- **Automatic redaction:** sensitive key/value patterns (such as `rpc-secret`, `token`, `password`, and `api_key`) and common credential prefixes (such as `sk-`, `ghp_`, `AKIA`, Bearer/Basic credentials, and JWTs) are redacted on write, import, edit, recall, and automatic injection. Values are replaced with `[REDACTED]`. On first opening an older vault, a one-time migration redacts memories, working memory, persona snapshots, review logs, capture cursors, and older patrol reports. API, export, backup, and patrol output paths apply an additional redaction pass.
- **Bilingual UI and generated content:** the interface supports Simplified Chinese and English, follows the DSH host language by default, and can be manually overridden in Settings. Existing memory content and snapshots are not translated. When English is explicitly selected, backend-generated distillations, semantic expansions, persona profiles, patrol reports, and the documented manual APIs use English prompts/templates; `auto` and Chinese settings fall back to Simplified Chinese. Agent tool descriptions and receipts remain Chinese.
- **Optional local model embeddings (experimental, off by default):** an optional local embedding channel can supplement retrieval. You must install the optional runtime package and model yourself. The plugin does not install dependencies or download models, forces remote model downloads off, and falls back to existing retrieval if the package, model, configuration, loading, or inference is unavailable. Real-model quality, latency, and memory usage have not yet been measured; no performance or quality guarantee is made.
- **Safer backup and semi-automatic sync:** backups can be written to an existing external sync directory. The plugin discovers its own backup files and provides read-only previews and conflict lists before import. Imports use a lock. Optional conflict-free auto-import is off by default. Only backup JSON files are synchronized; the SQLite database is never synchronized directly, and automatic bidirectional merging is not provided.
- **Scheduling and review improvements:** patrol, automatic backups, and persona synthesis can catch up after DSH starts. The overview includes a read-only scheduler health card. The review center supports batch approval/rejection with confirmation and per-item failure reporting, pending summaries, possible-duplicate hints, and keyboard shortcuts. A three-step first-run wizard appears only for genuinely fresh installations; existing users are not interrupted.
- **Minimal runtime footprint:** the only runtime package dependency is DSH's host-provided `@deepseek-ai/schemastery`. The rest uses `node:sqlite` and in-project BM25/vector indexing. There are no third-party runtime dependencies in the core plugin.

## 安装与兼容性 / Installation and compatibility

The plugin is published on npm. Each GitHub Release also includes a prebuilt tarball, so normal installation does not require a local build.

### Recommended: install through the DSH plugin manager

```sh
dsh plugin --profile desktop add memory-lattice
```

The npm package is the same artifact, but **installing it with `npm i` into an arbitrary directory does not register it with DSH**. Use the host plugin manager so DSH can load it.

To install a specific release directly from its prebuilt tarball:

```sh
dsh plugin --profile desktop add https://github.com/Lumivox-wiz/memory-lattice/releases/download/v0.3.2/memory-lattice-0.3.2.tgz
```

To install from the repository source (allow the package manager to run the build script when prompted):

```sh
dsh plugin --profile desktop add github:Lumivox-wiz/memory-lattice
```

**Compatibility**

- DSH: `>=0.1.5-alpha.2 <0.5.0-0`. The same plugin version supports DSH 0.2.x, DSH 0.3.x (including the 0.3.0-rc line), and DSH 0.4.x (including 0.4.0-rc.1). Compatibility adaptations for tool registration, prompt interpolation, event shapes, and API route authentication were added from 0.2.17 onward.
- Plugin runtime: Node.js `>=22.13.0`.
- DSH 0.3 has its own host requirement: Node.js `^24.22.3 || >=26.13.1`. This is a DSH requirement, not the plugin's own minimum.
- The `desktop` argument is a **profile directory name**. DSH Desktop loads `profiles/desktop`; `dsh web` uses `profiles/web`, and `headless` is another profile. Installing into the wrong profile can report success while the plugin remains absent from the client. If the command-line installation is not visible in DSH Desktop, add the same package name or URL under **Settings → Plugins** in the Desktop client. Replace `desktop` with your actual profile name when needed.

### Manual deployment on Windows

```powershell
git clone https://github.com/Lumivox-wiz/memory-lattice.git
cd memory-lattice
pwsh -File deploy.ps1
```

The script copies the plugin into the profile and registers its bundle (using `DSH_HOME` or `~/.dsh`). `lib/client.js` is committed to the repository, so `npm ci` is not required for deployment. Install dependencies only when running tests or changing source code.

After installation, **fully exit DSH Desktop, including the tray process, and restart it**. The client bundle is cached in memory by URL; hot reload does not replace it. Then open Settings → Memory Lattice, or use the 🧠 entry at the bottom of the sidebar.

## Optional local embeddings (manual setup)

This feature is **off by default**. The core plugin has no third-party runtime dependency, makes no network request for embeddings, and does not automatically install packages or download models. Keep it disabled to retain the existing retrieval path.

To enable it, prepare both items yourself:

1. **Optional runtime package:** install `@huggingface/transformers` in a directory of your choice. The installation is several hundred megabytes. It is not added to the plugin's core dependencies and is not installed with the plugin.
2. **Local model directory:** download and place the model files yourself. The recommended model is the ONNX quantized version of `bge-small-zh-v1.5` (approximately 24 MB). The directory should contain:

   ```
   <model-dir>/
     config.json              # includes hidden_size
     tokenizer.json
     onnx/
       model_quantized.onnx   # recommended; selected as q8 when present
       # or at least one .onnx file
   ```

Configure these settings in the plugin:

| Setting | Value |
|---|---|
| `embeddingEnabled` | `true` (default: `false`) |
| `embeddingProvider` | `local` |
| `embeddingModel` | Model name (optional; defaults to the directory name) |
| `embeddingModelPath` | Path to the local model directory |

In **Settings → Local embeddings**, you can enable the feature, select the `local` provider, and enter the model name and directory. The status card shows whether embeddings are enabled, their state (disabled / unavailable / ready), the reason, model name and dimensions, and index statistics (indexed / total, pending / stale). **Test** checks whether the model loads and returns a vector dimension; **Rebuild index** incrementally rebuilds the index using the current configuration.

The plugin forces `env.allowRemoteModels = false`. It does not connect to a cloud embedding service or upload memory content. Missing packages, missing model files, invalid configuration, or loading/inference errors produce a localized explanation and safely fall back to existing retrieval without blocking the chat path. You can also run a local check:

```sh
node tools/embed-smoke.mjs <model-directory>
```

**Real-model quality, latency, and memory use have not yet been measured.** Treat the feature as experimental and use your own local measurements; no quality or performance claim is implied.

## Interface language

The UI includes complete Simplified Chinese and English interface dictionaries and follows the DSH host language by default.

- **Automatic:** the default preference is **Follow DSH host language**. Chinese host language selects Simplified Chinese; English selects English. Unknown host languages fall back to Simplified Chinese. An open panel follows host-language changes live.
- **Manual override:** open the 🧠 panel → **Settings** → **General preferences → Interface language**, then choose **Follow DSH host language**, **简体中文**, or **English**. The choice applies immediately and is saved automatically. It does not reload the panel or discard the current tab, collapsed sections, or unsaved configuration edits.
- **Persistence:** a manual selection remains after a full DSH restart. Switch back to **Follow DSH host language** to restore automatic behavior.
- **Translation scope:** interface titles, navigation, buttons, forms, hints, toasts, known error messages, and date/number formatting are localized. **Your saved memory bodies, titles, tags, and existing snapshots are not automatically translated.**
- **Generated content:** when `uiLang='en'`, distillation, semantic expansion, persona synthesis, patrol reports, and the manual APIs `/patrol`, `/persona`, and `/persona/synthesize` use English prompts/templates. `auto`, unset, and `zh-CN` use Simplified Chinese. There is no separate backend-language setting and no new outbound call. Local fallback templates are bilingual. Agent tool descriptions and receipts remain Chinese.

## First-run wizard

A three-step wizard appears when the panel is opened for the first time **only on a genuinely fresh installation**: the local vault has no memories, persona snapshots, working-memory items, review logs, patrol reports, or other data, and configuration contains no keys other than migration markers. Existing users are not shown the wizard after upgrading, even if their old configuration lacks `onboardingDone`. Older server versions without the `isNewInstall` field also do not trigger it.

Nothing is changed until you explicitly choose and confirm an option:

1. **Security boundaries:** explains strict review by default, local storage and local vector retrieval, outbound processing disabled by default, and the environment-variable-only source for backup passphrases.
2. **Environment check:** detects available providers and the local data directory. The path can be copied; if clipboard access fails, the wizard explains how to copy it manually. You can continue without a provider; local recording and retrieval remain available.
3. **Explicit choice:** **Keep strict** writes only `auditMode=all` and `onboardingDone=true`; **Apply recommended settings** writes only the stated recommendations and does not change backup, encryption, or data-directory settings or enable outbound processing/embeddings; **Skip** writes only `onboardingDone=true`. Each step can be skipped. Selecting review-free mode (`auditMode=none`) requires an additional risk-confirmation checkbox.

After confirmation, `onboardingDone=true` is persisted and the wizard will not appear again. Existing settings and memory data remain compatible.

## Screenshots

| Memory nebula | Settings and data controls |
|---|---|
| ![Memory nebula](./docs/screenshots/nebula.png) | ![Settings](./docs/screenshots/config.png) |

The nebula is a hand-written 3D perspective projection rendered with canvas: clustering, rotation, drag-to-rotate, wheel zoom, click-to-focus, hover highlighting, and view reset. It has no chart-library dependency.

## Memory model and lifecycle

| Layer | Contents | Lifecycle | Entry point |
|---|---|---|---|
| Short-term memory (STM) | Raw events and recent context | 48-hour default lifetime; a recall hit can make it eligible for promotion | Captured automatically each turn; optional LLM distillation falls back to a raw summary on failure |
| Long-term memory (LTM) | Distilled, stable memories | SM-2 scheduling (1d → 3d → 7d → …); overdue items decay by pool half-life | Writes and promotions enter review; approval activates them |
| Dormant archive | Memories below the decay threshold | Retained rather than deleted; can be revived | Hidden from recall and graph until revived in the UI |
| Persona | Traits, preferences, goals, and decision style | Re-synthesized from LTM at low frequency (24-hour default); versioned snapshots | Automatic or manual synthesis |

### Retrieval and reinforcement

- **IDF-weighted BM25:** uses `k1=1.2`, `b=0.75`, and query normalization. Rare terms carry more weight and document length is normalized. Query-side stop-word and single-character filtering is applied; `dsh-purge` also indexes split forms. Scores are square-root scaled (a monotonic transformation, so ranking is unchanged) and pass a relative-evidence threshold: at least one matched term must contribute one third of the query's strongest signal.
- **Reinforcement:** automatic prompt injection is exposure only; it increments hit counts but does not reinforce a memory. A successful active recall of an overdue memory counts as a review and strengthens it (with overdue decay settled first). A hit before the due date does not advance the schedule. Failed reviews require an explicit failure mark. Reinforcement has a soft cap above strength 2.5 and discounts repeated recall of already-strong memories within six hours to reduce echo-chamber effects.
- **Deduplication:** write-time deduplication applies only to LTM (similarity threshold 0.85). Below-threshold similarities create a separate memory and a `near-dup` log rather than merging distinct facts. Automatic STM capture has three separate protections: an incremental cursor, exact-content fingerprints over seven days, and near-duplicate suppression (Dice ≥0.92) over 48 hours.
- **Recall quality:** relevance × memory strength × due weighting. An overdue memory reinforced by active recall first settles its overdue decay; automatic injection only records exposure, and an early hit does not advance scheduling.
- **Automatic injection:** at prompt assembly, the current user message is used to retrieve a small set of relevant memories within a character budget. The injection reports when additional results were omitted. Noise gating avoids greetings and short messages; session-level deduplication injects only newly relevant entries; core memories receive priority. An evidence threshold prevents strength or due weighting from promoting weak matches. Injected entries include identifiers, layer, type, strength, relevance, match reason, update time, and redacted sensitive content.
- **Effective half-lives:** core traits/preferences/goals do not decay; decisions/lessons/facts use 730 days, knowledge 240 days, and events 40 days. Decay is calculated from incremental anchors and does not depend on cleanup frequency.
- **Working memory:** simple deterministic rules (no model call) identify tasks and commitments from conversation. Up to three items are kept; an item expires after three days without mention and can be completed when the user says it is done. Working memory is not part of the memory lifecycle or nebula.
- **Patrol reports:** after 18:00 each day, a report can summarize clues such as rarely used memories, possible duplicates, candidate contradictions, items nearing decay, uncategorized items, and lingering tasks. Reports identify candidates; they do not change data.
- **Meta-memory (`memory_about`):** answers what is known about a topic and how reliable it is, including hits, confirmations, strength, lifecycle, age, and neighbor count. It is read-only and does not reinforce memories.
- **Lifecycle boundaries:** pending LTM is not subject to STM's 48-hour expiry or forgetting decay; SM-2 scheduling begins only after approval. STM, including pending STM, is cleaned after 48 hours. Hits and automatic-injection exposure only increment hit counts. At expiry, an STM item with hits or strength ≥1.5 becomes an LTM review candidate; otherwise it is discarded.
- **Review gate:** LTM writes enter pending review unless the host's `auditMode` is explicitly set to `none`. Pending memories are excluded from recall by mechanism. The “agent must not approve itself” instruction is a system-prompt rule, not permission isolation: a local process with a valid session token can still call approval APIs.
- **Memory nebula:** a 3D perspective star field clustered by memory type. Node size reflects strength; drag empty space to rotate, drag nodes to rearrange, use the wheel to zoom, and click to focus.

## Agent tools

| Tool | Description |
|---|---|
| `memory_recall` | Search memories. Returns IDs, layer/type, strength, creation/update times, and match reasons; near-duplicate entries are folded. An overdue active hit reinforces the memory; an early hit only records exposure. Sensitive values are redacted by default. |
| `memory_write` | Write a memory. `layer=ltm` enters review; `layer=stm` writes to STM. Deduplication (LTM 0.85 / agent STM 0.92) and redaction are applied. The receipt includes ID, layer, status, deduplication result, review state, and lifecycle information. |
| `memory_pending` | Read-only summary of the pending queue (no memory body). Approval/rejection is performed by the user in the panel; the agent cannot approve. |
| `memory_update` | Update a memory's title, body, tags, or type. Changed LTM content returns to review; STM retains its state and 48-hour timer. No-op updates do not refresh the record. |
| `memory_forget` | Move a memory to the recycle bin. It can be restored in the panel; permanent deletion is panel-only. |
| `memory_promote` | Manually promote STM to LTM. When review is enabled, the promoted item enters the pending queue. |
| `memory_about` | Read-only meta-memory: hits, confirmations, strength, lifecycle, age, and neighbor count. |

## 上手示例 / Quick start

1. **Talk normally.** Conversation is captured into STM. If distillation is enabled, a model can turn it into concise memories; distillation is off by default and requires a selected provider. Without distillation (or if it fails), raw capture is cleaned deterministically on-device without a model call.
2. **Review new long-term memories.** Open the 🧠 panel → **Review** and approve entries you want to keep. Review-free mode can be selected in host settings with `auditMode=none`, but then you no longer approve each memory individually.
3. **Verify recall.** Ask about something discussed earlier, or ask the agent to call `memory_recall`. Relevant memories can be injected automatically into the conversation context.
4. **Check the lifecycle.** The **Overview** page shows layer counts, strength distribution, and the forgetting curve. The scheduler health card shows last and estimated next run times for patrol, backups, and persona synthesis, including overdue status when DSH was closed.
5. **Back up your data.** Open **Settings → Backup → Back up now**, or enable scheduled backups. For encryption, use a passphrase of at least eight characters. **A lost passphrase cannot be recovered.**
6. **Restore deleted entries.** Deletion requires confirmation and moves the item to the separate **Recycle bin** tab, where it can be restored to its previous state.

## CLI backup and synchronization

`tools/import-export.mjs` works without a running DSH process:

```sh
node tools/import-export.mjs --export backup.json
node tools/import-export.mjs --import backup.json --mode merge --dry-run
node tools/import-export.mjs --auto-backup --sync-dir "D:\\Sync\\memory-lattice" --encrypt --keep 7
node tools/import-export.mjs --sync-list --sync-dir "D:\\Sync\\memory-lattice"
node tools/import-export.mjs --sync-preview --sync-dir "D:\\Sync\\memory-lattice"
node tools/import-export.mjs --sync-import --confirm-import --sync-dir "D:\\Sync\\memory-lattice"
```

- **Passphrase source:** only the `MEMORY_LATTICE_BACKUP_PASSPHRASE` environment variable is accepted. The CLI does not accept passphrases as command-line arguments and does not print them in logs. If encryption is requested but the variable is missing or shorter than eight characters, no plaintext backup is written and the backup watermark is not advanced.
- **Command behavior:** `--auto-backup` reuses the same watermark, retention, and encryption logic as the UI scheduler. `--sync-list` lists only plugin-owned `memory-lattice-backup-*.json` files and read-only metadata. `--sync-preview` never writes to the vault. `--sync-import` writes only when `--confirm-import` is supplied; otherwise it previews and returns a non-zero status. Conflicts or different vault origins are not overwritten (exit code 2).
- **Exit codes:** 0 = success/no conflicts; 1 = argument, I/O, preview, import, missing-passphrase, or lock error; 2 = conflict or different source requiring manual handling.
- **Sync boundary:** never synchronize `memory-lattice.db`, `-wal`, `-shm`, or the entire data directory. Synchronize only `memory-lattice-backup-*.json` files. The plugin does not run a persistent daemon; when DSH is closed, an external scheduled task can invoke the CLI.

### Windows Task Scheduler example

Set the passphrase in the current user's environment (do not put it in a task command or plaintext script):

```powershell
setx MEMORY_LATTICE_BACKUP_PASSPHRASE "your-long-passphrase"
```

Create a daily backup task, adjusting paths for your machine:

```powershell
schtasks /Create /TN "Memory Lattice Auto Backup" /SC DAILY /ST 09:00 /TR "node \"<repository-path>\\tools\\import-export.mjs\" --vault \"%USERPROFILE%\\.dsh\\memory-lattice\" --sync-dir \"D:\\Sync\\memory-lattice\" --auto-backup --encrypt --keep 7"
```

Run it manually with `schtasks /Run /TN "Memory Lattice Auto Backup"`. The task runs as the current account to access its environment variables. You can use another schedule such as `/SC HOURLY`. For imports, run `--sync-preview` first, review the result, and then explicitly run `--sync-import --confirm-import`. Do not connect automatic import to an unreviewed shared directory.

## Semantic retrieval channels

BM25 handles literal matching; paraphrased queries can otherwise miss relevant memories. The plugin provides two standard channels and one optional experimental channel:

| Channel | Method | Network/outbound | Default |
|---|---|---|---|
| **Local co-occurrence vectors** (`vectorRecall`) | Sliding-window word co-occurrence → PPMI → 128-dimensional signed-hash random projection → cosine similarity, combined with lexical matching. The index is built in the background and invalidated by corpus signature. It is unavailable when the corpus is too small (fewer than six memories or an insufficient vocabulary), in which case retrieval falls back to lexical matching. | None | On |
| **Model query expansion** (`semanticRecall`) | A model rewrites the query into 3–5 related short phrases; each is searched with BM25 and results are merged by ID. | Yes, only with an explicitly selected provider | Off |
| **Local model embeddings** (`embeddingEnabled`, experimental) | An optional local ONNX model adds an embedding retrieval channel. You install the optional package and model yourself; failures fall back to existing retrieval. No automatic download or cloud service. Real-model quality, latency, and memory are not yet measured. | None | Off |

Fusion clamps the lexical score `lex` to [0,1] and combines semantic score `sem` as `1-(1-lex)(1-0.85·sem)`. This is **additive only**: vector retrieval cannot lower a lexical match. A semantic-only match must also pass `vectorMin` (0.32 for explicit recall / 0.45 for automatic injection).

## Data ownership and backup

| Capability | Behavior |
|---|---|
| Full export | **Settings → Backup → Full export** includes all memories, persona snapshots and evidence, working tasks, persona exclusions, and an allowlist of non-sensitive configuration (`memory-lattice-export/v3`). Import remains compatible with v1/v2. Review logs and patrol reports are not included. |
| Encrypted backup | Optional passphrase (at least 8 characters), scrypt key derivation, and AES-256-GCM JSON envelope. The passphrase is sent only in the POST body, not stored on disk, logged, or placed in a URL. **If you lose it, the backup cannot be recovered.** |
| Incremental backup | Exports entries changed since the previous watermark plus a deletion list. Same-origin restore aligns by `id + updated_at`; different/unknown-origin files never overwrite a local entry with the same ID and are treated as new entries with conflicts shown in preview. |
| Scheduled backup | Off by default. When enabled, incremental backups run at `backupIntervalHours` (24-hour default) and retain `backupKeep` files (7 by default). The destination defaults to the vault's `backups/` directory and can be an existing external sync directory. Encryption passphrases come only from `MEMORY_LATTICE_BACKUP_PASSPHRASE`; if unavailable, the run is skipped without writing a file. |
| Import / migration | Choose a file, preview new/update/skip/merge/delete changes, then explicitly execute. Modes: `skip` (default, idempotent), `merge` (near-duplicates become reinforcement), `new`, and `replace` (requires typing `REPLACE`). Import uses a directory lock (`.memory-lattice-import.lock`) with ownership validation and stale-lock cleanup; concurrent imports are rejected and a failed import rolls back and releases the lock. |
| Import from backup directory | Discover only plugin-owned backup files, show time and size, preview, and explicitly import. This is the supported semi-automatic cross-device workflow. |
| Sync discovery and preview | `GET /sync/files` lists plugin-owned backup files and read-only metadata. `POST /sync/preview` previews a selected backup without writing to the vault. Both use the server-configured `backupDir`; clients cannot supply an arbitrary path. Non-owned filenames and path traversal are rejected. |
| Conflict-free auto-import (optional) | `syncAutoImport` is off by default. When explicitly enabled, only conflict-free incremental changes are imported. Conflicts, different origins, or no changes result in no write; repeated calls do not import the same changes twice. The endpoint is protected by the session token. |
| CLI migration | Use `node tools/import-export.mjs --export backup.json` or `--import backup.json --mode merge --dry-run`; the CLI does not require DSH to be running. |
| Retention by age | Per-type retention in Settings. Items are eligible only after the configured age and only if they have never been recalled. Core memories are exempt. |
| Retention by count | Per-type maximum counts. Excess entries are removed in order of hit count, strength, and last update; the weakest and least recently used are removed first. Core memories are exempt. |
| Capacity limit | `maxMemories` defaults to 20,000; overflow removes the weakest unused entries first. |
| Clear vault | **Settings → Clear memory vault** requires a second confirmation and performs a hard delete followed by SQLite `VACUUM`. |
| Persona evidence | Each snapshot records the memories used to create it. Historical snapshots show source, strength, hits, confirmations, and review time. |

All deletion except an explicit vault clear is **soft deletion**. Confirmed deletion moves the item to the separate Recycle bin tab, where it can be restored to its previous state (dormant items return to dormant; other items return to active).

### Three important scheduled-backup boundaries

- **Off by default.** Features with side effects, outbound calls, or disk writes are gated behind explicit opt-in. Scheduled backups follow the same rule.
- **Passphrases are never stored in configuration.** The only source is `MEMORY_LATTICE_BACKUP_PASSPHRASE`. If encryption is enabled and the variable is absent, the run is skipped and writes no file; it never silently falls back to plaintext.
- **External backup directories must already exist.** Leave `backupDir` empty to use `<vaultDir>/backups`, or specify an existing absolute or `~/...` directory. The vault itself, its ancestor directories, non-directories, and missing external directories are rejected and fall back to the vault's `backups/`. Relative paths escaping the vault (such as `../`) also fall back. The plugin only creates, synchronizes, or removes files named `memory-lattice-backup-*.json`; it never touches the SQLite database, WAL/SHM files, or unrelated user files. Settings and the backup panel show the resolved path, whether it is inside or outside the vault, writability, and fallback reasons.

You can validate the configuration by selecting **Back up now** in Settings. It uses the same logic as scheduled backup. If encrypted manual backup succeeds, the scheduled path uses the same encryption behavior. When scheduled backups are enabled without encryption, Settings displays a warning. DSH startup also catches up missed patrol, backup, and persona tasks; these tasks run only while the DSH process is alive and do not execute while DSH is closed.

## 安全与隐私边界 / Security and privacy boundaries

| Threat | Mitigation and limitation |
|---|---|
| Persistent prompt injection (captured malicious text injected on later turns) | Automatic injection includes only active, approved LTM. Raw automatically captured content (`source like 'auto%'`) is never injected, including in review-free mode. The injected block says “data, not instructions” and flattens code fences. |
| Outbound conversation content | Distillation is off by default and requires an explicitly selected provider to send content. Persona synthesis is also gated: `personaAutoSynth` defaults off and requires `personaProvider`; otherwise local rules are used. Host permissions accurately declare `network: limited`. |
| Optional embedding package and model | Off by default; core has no third-party runtime dependency and no outbound embedding calls. Enabling it requires user-installed `@huggingface/transformers` and a local model. Remote downloads are disabled and no memory content is uploaded. Residual risk: the optional package and model are third-party code/data loaded into the local process; they are not distributed with the plugin and are not covered by plugin supply-chain signature checks. Verify their source, license, and version yourself. |
| Local API calls from pages/processes | Plugin activation creates a random in-process session token that is not persisted and rotates on restart. Every route except `POST /session`, including read-only routes, requires the token. The handshake itself uses source proof and rate limiting. DSH Desktop's application shell strips origin information; requests without an Origin header and with a loopback Host use a compatibility fallback, while cross-site requests carrying an Origin are still blocked. Tokens are delivered through an `HttpOnly; SameSite=Strict` cookie and `X-ML-Token` header. Same-origin checks, write-source proof, a 60-request/minute limit, and request-body limits (256 KB general / 16 MB import) also apply. Embedding management routes use the same token and origin checks; status does not reveal the model path, and rebuild accepts no client-supplied path or parameters. |
| Backup/export file exposure | The database itself is plaintext SQLite (an explicit non-goal). Backups can be encrypted; the passphrase is environment-variable-only and never stored in config or logs. Enabling encryption without a passphrase skips the backup rather than writing plaintext. Treat unencrypted exports as sensitive, restrict directory permissions, and securely remove old files. Automated tests cover encrypted export/import recovery and rejection of incorrect or missing passphrases. |
| Scheduled work and startup catch-up | Patrol, scheduled backups, and persona synthesis run only while DSH is running. There is no persistent daemon. Startup catch-up respects each feature's opt-in, encryption passphrase, outbound LLM gates, and idempotency. Use an external scheduled task with the CLI if work must run while DSH is closed. |
| Duplicate configuration sources | The shadow `/config/audit-mode` endpoint and hand-written SQLite mirror were removed. Host settings are the single source of truth for audit mode and are synchronized one way into the database. |
| Arbitrary vault paths | `vaultDir` accepts only paths under `$DSH_HOME` and is not writable through the API. Use the `MEMORY_LATTICE_DIR` environment variable to relocate the vault. |
| Supply chain | Core dependencies are locked in `package-lock.json` for reproducible installation. Optional embedding packages and models are obtained by the user, are not distributed with the plugin, and are outside the plugin's supply-chain verification scope. |

**What the session token does and does not protect:** `Origin`, `Referer`, and `Sec-Fetch-*` are browser cross-site signals, not identity credentials; any local process can forge or omit them. The token blocks cross-site web pages and blind requests without a token. A process running as the same OS user can request `POST /session` and obtain a token (the loopback compatibility path may not even require forged source headers), and another host plugin in the same process can forge requests or directly open the plaintext SQLite vault. True identity isolation must be provided by the host. This plugin closes an otherwise unprotected local HTTP surface; it does not claim to isolate local processes.

### Threat model: scope and non-goals

**In scope: a single user and a local DSH profile.** Within this scope, the plugin has explicit mitigations for:

- Malicious websites and cross-site requests (read and write routes, including embedding management).
- Blind scans of the local port and requests without a session token (rejected with 401).
- Automatically captured third-party text being replayed into system prompts (injection boundary).
- Outbound processing without opt-in (distillation and persona synthesis have separate gates; local embeddings are off by default and do not connect to a service).

**Non-goals — protections the plugin does not claim to provide:**

| Non-goal | Why | Appropriate mitigation |
|---|---|---|
| Malicious local processes running as the same OS user | They can request a session token and directly read the plaintext `memory-lattice.db`. | OS account isolation, or place the vault in a location protected by ACLs and disk encryption. |
| Other host plugins forging handshake headers | Plugins and host code share a process, filesystem, and network context. | A host-provided capability token that identifies the caller (an upstream dependency; noted in `lib/api.js`). |
| At-rest encryption of the database or plaintext backups | Plaintext SQLite is an intentional, inspectable/editable design choice. SQLCipher-like encryption was researched but is not built in; the project does not implement its own encryption. | Disk/directory encryption or ACLs; encrypt exported backups and restrict their directory permissions. |
| Trustworthiness of optional local embedding packages/models | They are installed by the user, loaded into the process, and are not signature-verified by this plugin. | Verify source, license, and version; use disk encryption or a restricted account; otherwise leave the feature disabled. |
| Multi-user concurrent access | The design assumes one user and one SQLite-backed profile. | Not supported. |

In short: **the local HTTP layer is designed to resist cross-site websites and requests without a token, not malicious processes running as the same user. It is not OS-level data isolation and does not promise zero risk.**

## Performance benchmarks

Run a deterministic synthetic benchmark:

```sh
node tools/bench.mjs --sizes 5000,20000 --queries 20 --json --out <results.json>
```

Without `--out`, results are written to the system temporary directory; `--keep` retains the temporary database and `--help` lists options. The benchmark uses fixed-seed synthetic data: it does not connect to the network, read real memories, or write to the repository's data directory. It measures database creation, BM25 retrieval, local vector index construction/query, `/list`, `/graph`, and `/overview` API latency and memory. Results vary by machine and load and are **not an `npm test` threshold**. The local vector index has a `MAX_DOCS=2000` limit, so `docCount` can be lower than the total memory count.

### Reference baseline (2026-12-21)

Node.js v26.13.0, Windows; one local sample for reference only.

| Metric | 5,000 entries | 20,000 entries |
|---|---:|---:|
| Database creation (ms) | 173.29 | 728.98 |
| BM25 average (20 queries, ms) | 294.97 | 1417.21 |
| BM25 p95 (ms) | 369.9 | 1479.73 |
| Vector index build (ms, docCount=2000) | 354.88 | 628.56 |
| Vector query average (ms) | 0.01 | 0.01 |
| `/list` (60 entries, ms) | 33.94 | 85.25 |
| `/graph` (300 nodes, ms) | 39.95 | 89.84 |
| `/overview` (ms) | 65.85 | 223.75 |
| Peak RSS (MB) | 339.3 | 510.7 |

This is a single-machine sample, not a performance guarantee or fixed threshold. Use measurements from your own machine.

## Development

```sh
npm ci                 # Install dependencies (including DSH peer dependencies)
npm run build          # Bundle the client from source into lib/client.js
npm test               # 575 项守卫（smoke / guard tests）
npm run neg（272 条） # Negative controls: deliberately break guards and confirm they fail
npm run preview        # Render UI with fixture data and save screenshots under tools/
npm run e2e            # Front-end E2E: responsive layouts and interaction assertions (requires local Edge)
```

- CI (`.github/workflows/ci.yml`) runs `npm ci`, production dependency audit, smoke tests, negative controls, and verifies that `lib/client.js` matches source. GitHub Actions are pinned to commit SHAs.
- Publishing to npm is triggered by pushing a version tag (`git tag v<version> && git push --tags`). The tag must match `package.json`; `publish.yml` checks this. Publishing uses npm Trusted Publishing (OIDC), not a local npm token or 2FA code. Provenance is generated by npm. The workflow runs the guards, publishes the package, and creates a GitHub Release with the prebuilt tarball.
- During development, a profile's dependencies can point to the repository with `link:<repo>`. After changes, run `npm run build` and restart the client.

Windows deployment helpers:

```powershell
pwsh -File deploy.ps1
pwsh -File deploy.ps1 -SkipProfile
```

After changing `src/`, run `npm run build`. After changing `lib/client.js`, fully exit and restart DSH because the bundle is cached by URL. The database is stored at `$DSH_HOME/memory-lattice/memory-lattice.db` (SQLite WAL, single file, inspectable/manageable). For visual or layout changes, run `npm run preview` and inspect the screenshots rather than guessing from the host UI.

### Front-end E2E layout audit (local / Windows)

- **Requirements:** Node.js 22+ (built-in global WebSocket), `npm ci` (uses the existing esbuild dev dependency; no new dependency), and Microsoft Edge. The runner searches standard Edge paths and falls back to Chrome; set `EDGE_PATH` if needed. The fixture stubs all fetch calls, does not access the network, and writes build artifacts/reports/screenshots to the system temp directory or the specified `--out` path.
- **Default command:** `npm run e2e` covers four widths (320/360/720/1080) × light/dark × zh-CN/en × eight tabs: 128 layout combinations plus five interaction assertions per language.
- **Quick sample:**
  ```sh
  node tools/e2e/run.mjs --widths 320,720 --themes light --langs zh-CN,en --screenshots sample
  ```
- **Options:** `--widths`, `--themes`, `--langs`, `--tabs`, `--screenshots sample|all|fail|none`, `--out <dir>`, `--height`, `--no-interactions`, `--keep-profile`, and `--help`.
- **Assertions:** horizontal overflow and native-control text clipping are checked for each combination. Interaction checks cover tab switching, overview-card navigation, review selection and keyboard shortcuts (without approving/rejecting), opening/closing the graph modal, and configuration sections without horizontal overflow.
- **Output and exit code:** stdout includes summaries and failure details; `report.json` and screenshots are written to the selected output directory. Any failure exits 1; all passing exits 0. Sample screenshots are generated by default for overview/graph, and failing combinations are also captured unless screenshots are disabled. E2E does not change the meaning or count of `npm test`.
- **Optional scheduled run:** Windows Task Scheduler can run `npm run e2e` weekly. This is not wired into Linux CI and does not attach to a live host CDP session.

## Project structure

```
index.js                  Plugin entry: settings, tools, prompt injection, scheduling, API routes
lib/db.js                 SQLite schema and migrations
lib/store.js              Storage, BM25 retrieval, review state machine, graph data
lib/ebbinghaus.js         SM-2 reinforcement, pool half-life decay, STM expiry
lib/vectors.js            Local co-occurrence vectors and background index
lib/semantic.js           Optional model query expansion (outbound; off by default)
lib/embeddings.js         Embedding abstraction, configuration, loading, fallback
lib/embeddings-local.js   Optional local Transformers + model adapter (off by default)
lib/embed-index.js        Embedding vector table, incremental index, cleanup
lib/embedding-runtime.js  Embedding runtime and hybrid retrieval
lib/scheduler.js          Scheduler catch-up and health pure functions
lib/sync.js               Backup discovery, read-only preview, conflicts, auto-import
lib/capture.js             Conversation-to-STM capture and deterministic fallback
lib/persona.js             Persona synthesis, snapshots, evidence, exclusions
lib/working.js             Working memory (tasks and commitments)
lib/patrol.js              Patrol reports and actionable queue
lib/retention.js           Age/count retention, capacity limit, vault clearing
lib/backup.js              Encrypted export and incremental watermark
lib/importer.js            Import normalization, modes, upsert, deletion alignment
lib/api.js                 Local JSON API, session token, origin checks, rate/body limits
src/client.jsx             UI: overview, memories, review, persona, graph, settings
src/graph3d.jsx            Canvas 3D memory nebula
src/i18n.js                Simplified Chinese/English dictionaries and localization
tools/                    Build, smoke/negative tests, previews, benchmarks, recall eval,
                          E2E, and import/export/sync CLI
docs/screenshots/          README screenshots
```

## Known limitations

1. **End-to-end testing of real embedding models is still pending.** Standard retrieval has three channels: (1) BM25 lexical matching; (2) local co-occurrence vectors (`vectorRecall`, on by default), which find contextually related terms learned from the vault; and (3) LLM query expansion (`semanticRecall`, off by default and requires a provider). Experimental local model embeddings are an additional optional channel and are off by default. These methods depend on the local corpus or local model. A paraphrase with no shared learned context can still be missed. Local model embeddings do not send memory content over the network, but require user-installed third-party code and model files; real-model quality, latency, and memory measurements remain outstanding. Cloud embeddings are not implemented because they conflict with the zero-outbound design goal.
2. **Multi-device synchronization is semi-automatic, not automatic bidirectional sync.** A supported workflow is to keep backup files in an external sync directory, enable scheduled backups, and let the sync client transfer those files. On another device, discover the plugin-owned backup, preview it, and explicitly confirm import. Incremental backups, encryption, import locks, conflict lists, and optional conflict-free auto-import are supported. Automatic push, bidirectional reconciliation, and automatic merging are not implemented. Existing ecosystem tools such as `dsh-backup-sync` and `dsh-webdav-sync` synchronize DSH profile directories, while this plugin's vault is under `$DSH_HOME/memory-lattice/` outside the profile directory.

   **Never synchronize `memory-lattice.db` directly.** SQLite also uses `-wal` and `-shm` files, which a sync client may transfer independently and out of order, corrupting the database. Synchronize exported backup files under `backups/`; keep each device's live database local.

## 获取帮助 / Help

| Need | Where |
|---|---|
| Report a bug or request a feature | [Open an issue](https://github.com/Lumivox-wiz/memory-lattice/issues) |
| Report a security issue | Read [SECURITY.md](./SECURITY.md); **do not** open a public issue |
| Contribute | See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup, checks, and conventions |
| Release history | [CHANGELOG.md](./CHANGELOG.md) |
| Installation problems | Check the [installation section](#installation-and-compatibility), especially the selected profile and the requirement to restart DSH Desktop |

## 参与贡献 / Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before submitting changes.

## License

[MIT](./LICENSE) © 2026 澪梦 (Lumivox-wiz)
