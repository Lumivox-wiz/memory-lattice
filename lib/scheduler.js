// 忆枢 · 调度到点判断（纯函数，可注入时间；不创建定时器、不读写文件、不联网）

const HOUR_MS = 3600_000

/** 本地日期 YYYY-MM-DD（与 lib/patrol.js localDay 同口径，非法时间返回空串） */
export function localDayString(now = Date.now()) {
  let d
  try { d = new Date(now) } catch { return '' }
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function patrolHourOf(v) {
  if (typeof v !== 'number' && (typeof v !== 'string' || v.trim() === '')) return 18
  const n = Number(v)
  return Number.isFinite(n) ? n : 18
}

function intervalHoursOf(v) {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : 24
}

function cfgOf(cfg) {
  return cfg && typeof cfg === 'object' ? cfg : {}
}

export function isPatrolDue({ now = Date.now(), cfg = {}, lastPatrolDay = '' } = {}) {
  try {
    const c = cfgOf(cfg)
    if (c.enabled === false || c.patrolEnabled === false) return false
    let d
    try { d = new Date(now) } catch { return false }
    if (Number.isNaN(d.getTime())) return false
    if (d.getHours() < patrolHourOf(c.patrolHour)) return false
    if (String(lastPatrolDay) === localDayString(now)) return false
    return true
  } catch {
    return false
  }
}

export function isBackupDue({ now = Date.now(), cfg = {}, lastAutoBackupAtMs = 0 } = {}) {
  try {
    const c = cfgOf(cfg)
    if (c.enabled === false || c.backupAuto !== true) return false
    const hours = intervalHoursOf(c.backupIntervalHours)
    const last = Number(lastAutoBackupAtMs)
    if (!Number.isFinite(last) || last <= 0) return true
    const nowMs = Number(now)
    return Number.isFinite(nowMs) && nowMs - last >= hours * HOUR_MS
  } catch {
    return false
  }
}

export function isPersonaDue({ now = Date.now(), cfg = {}, lastPersonaAtMs = 0 } = {}) {
  try {
    const c = cfgOf(cfg)
    if (c.enabled === false || c.personaEnabled === false) return false
    const hours = intervalHoursOf(c.personaIntervalHours)
    const last = Number(lastPersonaAtMs)
    if (!Number.isFinite(last) || last <= 0) return true
    const nowMs = Number(now)
    return Number.isFinite(nowMs) && nowMs - last >= hours * HOUR_MS
  } catch {
    return false
  }
}
