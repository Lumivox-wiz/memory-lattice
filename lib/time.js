// 忆枢 · 时间解析（SQLite datetime('now') 写的是 UTC 空格格式，不能直接 Date.parse）
//
// SQLite 的 'YYYY-MM-DD HH:MM:SS' 在 JS 里会被按本地时区解析（UTC+8 下偏 8 小时），
// 而带 T/Z 的 ISO 字符串按 UTC 解析。统一在这里归一，避免各模块各写一份。

/** 把 SQLite 空格 UTC 或 ISO 字符串解析成 epoch ms；解析失败返回 fallback。 */
export function parseDbTime(value, fallback = 0) {
  const s = String(value || '').trim()
  if (!s) return fallback
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? s.replace(' ', 'T') + 'Z' : s
  const t = Date.parse(iso)
  return Number.isFinite(t) ? t : fallback
}

/** 统一成 SQLite 风格的 UTC 字符串（YYYY-MM-DD HH:MM:SS），供 SQL datetime() 比较。 */
export function dbStamp(d = Date.now()) {
  if (typeof d === 'number') return new Date(d).toISOString().replace('T', ' ').slice(0, 19)
  const s = String(d || '')
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return s
  return new Date(s).toISOString().replace('T', ' ').slice(0, 19)
}
