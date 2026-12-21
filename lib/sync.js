import fs from "node:fs"
import path from "node:path"
import { inspectBackupDir, listBackupFiles, readBackupFile } from "./backup.js"
import { previewImport } from "./importer.js"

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
