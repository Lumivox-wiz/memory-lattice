import fs from "node:fs"
import path from "node:path"
import { inspectBackupDir, listBackupFiles, readBackupFile } from "./backup.js"
import { previewImport, applyImport } from "./importer.js"

export const SYNC_FILES_LIMIT = 100

export function listSyncFiles(root, setting = "", opts = {}) {
  const info = inspectBackupDir(root, setting)
  if (!info.ok) {
    return {
      ok: false,
      error: info.error || "backup-dir-invalid",
      dirInfo: info,
      files: [],
      total: 0,
      truncated: false,
    }
  }
  const all = listBackupFiles(info.dir)
  const rawLimit = Number(opts?.limit)
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : SYNC_FILES_LIMIT
  const truncated = all.length > limit
  const files = all.slice(0, limit).map((entry) => {
    const name = entry.name
    const size = entry.size
    const mtime = entry.mtime
    try {
      const raw = fs.readFileSync(path.join(info.dir, name), "utf8")
      const obj = JSON.parse(raw)
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        const encrypted = !!(obj.encrypted && typeof obj.encrypted === "object")
        const format = typeof obj.format === "string" ? obj.format : ""
        const exportedAt = !encrypted && typeof obj.exportedAt === "string" ? obj.exportedAt : ""
        return { name, size, mtime, encrypted, format, exportedAt, readable: true }
      }
      return {
        name,
        size,
        mtime,
        encrypted: false,
        format: "",
        exportedAt: "",
        readable: false,
        error: "invalid-backup-json",
      }
    } catch (e) {
      if (e instanceof SyntaxError) {
        return {
          name,
          size,
          mtime,
          encrypted: false,
          format: "",
          exportedAt: "",
          readable: false,
          error: "invalid-backup-json",
        }
      }
      return {
        name,
        size,
        mtime,
        encrypted: false,
        format: "",
        exportedAt: "",
        readable: false,
        error: "read-failed",
      }
    }
  })
  return { ok: true, dirInfo: info, files, total: all.length, truncated }
}

export function previewSyncFile(root, setting = "", name = "", { mode = "skip", passphrase = "" } = {}) {
  const info = inspectBackupDir(root, setting)
  if (!info.ok) return { ok: false, error: info.error || "backup-dir-invalid" }
  const file = String(name || "").trim()
  if (!file) return { ok: false, error: "备份文件名不合法" }
  let raw
  try {
    raw = readBackupFile(info.dir, file)
  } catch (e) {
    return { ok: false, error: String(e?.message || e) }
  }
  try {
    const p = previewImport(root, raw, { mode, passphrase })
    const base = p && typeof p === "object" ? p : { ok: false, error: "预览失败" }
    return { ...base, file }
  } catch (e) {
    return { ok: false, error: String(e?.message || e) }
  }
}

export function autoImportSyncFile(root, setting = "", name = "", { enabled = false, passphrase = "", now = Date.now() } = {}) {
  if (enabled !== true) {
    return { ok: false, code: "auto-import-disabled", error: "未开启无冲突增量自动导入" }
  }
  const info = inspectBackupDir(root, setting)
  if (!info.ok) {
    return { ok: false, code: "sync-dir-invalid", error: info.error || "backup-dir-invalid" }
  }
  let file = String(name || "").trim()
  if (!file) {
    const list = listBackupFiles(info.dir)
    if (!list || list.length === 0) {
      return { ok: false, code: "no-sync-files", error: "同步目录没有可导入的备份文件" }
    }
    file = list[0].name
  }
  const preview = previewSyncFile(root, setting, file, { mode: "skip", passphrase })
  if (!preview || preview.ok === false) {
    return { ok: false, code: "preview-failed", error: preview?.error || "预览失败", file, preview: preview || null }
  }
  if ((preview.conflict || 0) > 0 || (preview.deleteConflict || 0) > 0 || preview.sameSource === false) {
    return {
      ok: false,
      code: "sync-conflict",
      error: "存在冲突或来源不一致，已停止自动导入",
      file,
      preview,
      conflict: preview.conflict || 0,
      deleteConflict: preview.deleteConflict || 0,
      conflictList: Array.isArray(preview.conflictList) ? preview.conflictList : [],
      sameSource: preview.sameSource !== false,
    }
  }
  const changes =
    (preview.create || 0) +
    (preview.update || 0) +
    (preview.merge || 0) +
    (preview.deleted || 0) +
    (preview.personaNew || 0) +
    (preview.working || 0)
  if (changes <= 0) {
    return { ok: true, imported: false, reason: "no-changes", file, preview }
  }
  let raw
  try {
    raw = readBackupFile(info.dir, file)
  } catch (e) {
    return { ok: false, code: "read-failed", error: String(e?.message || e), file }
  }
  let result
  try {
    result = applyImport(root, raw, { mode: "skip", passphrase, now })
  } catch (e) {
    return { ok: false, code: "auto-import-failed", error: String(e?.message || e), file, preview, result: null }
  }
  if (!result?.ok) {
    return { ok: false, code: "auto-import-failed", error: result?.error || "自动导入失败", file, preview, result: result || null }
  }
  return { ok: true, imported: true, file, preview, result }
}
