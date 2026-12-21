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

function validDateOf(v) {
  try {
    const d = new Date(v)
    return Number.isNaN(d.getTime()) ? null : d
  } catch { return null }
}

/** 间隔任务的下次运行时间与到期状态（纯函数；非法输入安全回退，不抛异常） */
export function nextRunAtForInterval(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {}
  const hours = intervalHoursOf(o.intervalHours)
  const now = o.now === undefined ? Date.now() : o.now
  try {
    const last = Number(o.lastMs)
    if (!Number.isFinite(last) || last <= 0) {
      return { lastAt: '', nextRunAt: null, overdue: true, intervalHours: hours }
    }
    const lastDate = new Date(last)
    if (Number.isNaN(lastDate.getTime())) {
      return { lastAt: '', nextRunAt: null, overdue: true, intervalHours: hours }
    }
    const nextMs = last + hours * HOUR_MS
    const nextDate = new Date(nextMs)
    if (Number.isNaN(nextDate.getTime())) {
      return { lastAt: lastDate.toISOString(), nextRunAt: null, overdue: true, intervalHours: hours }
    }
    const nowMs = Number(now)
    return {
      lastAt: lastDate.toISOString(),
      nextRunAt: nextDate.toISOString(),
      overdue: Number.isFinite(nowMs) ? nowMs >= nextMs : false,
      intervalHours: hours,
    }
  } catch {
    return { lastAt: '', nextRunAt: null, overdue: true, intervalHours: hours }
  }
}

/** 调度健康状态（纯函数，只计算不写库/不触发任务/不泄露路径） */
export function buildScheduleHealth(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {}
  const now = o.now === undefined ? Date.now() : o.now
  const c = cfgOf(o.cfg)
  const nowDate = validDateOf(now)
  let checkedAt = ''
  try { if (nowDate) checkedAt = nowDate.toISOString() } catch { checkedAt = '' }

  const patrolEnabled = c.enabled !== false && c.patrolEnabled !== false
  const hour = patrolHourOf(c.patrolHour)
  const lp = o.lastPatrol && typeof o.lastPatrol === 'object' ? o.lastPatrol : null
  const lastDay = lp && lp.day ? String(lp.day) : ''
  const lastAt = lp && lp.created_at ? String(lp.created_at) : ''
  const today = localDayString(now)
  const overduePatrol = patrolEnabled && !!nowDate && nowDate.getHours() >= hour && lastDay !== today
  let nextRunAtPatrol = null
  if (patrolEnabled && nowDate) {
    if (overduePatrol) {
      try { nextRunAtPatrol = nowDate.toISOString() } catch { nextRunAtPatrol = null }
    } else {
      try {
        const next = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate(), hour, 0, 0, 0)
        if (lastDay === today) next.setDate(next.getDate() + 1)
        nextRunAtPatrol = next.toISOString()
      } catch { nextRunAtPatrol = null }
    }
  }

  const backupEnabled = c.enabled !== false && c.backupAuto === true
  const backupHours = intervalHoursOf(c.backupIntervalHours)
  const backupInfo = nextRunAtForInterval({ now, lastMs: o.lastAutoBackupAtMs, intervalHours: backupHours })
  const backup = {
    enabled: backupEnabled,
    intervalHours: backupHours,
    lastAt: backupInfo.lastAt,
    nextRunAt: backupEnabled ? backupInfo.nextRunAt : null,
    overdue: backupEnabled ? backupInfo.overdue : false,
  }

  const personaEnabled = c.enabled !== false && c.personaEnabled !== false
  const personaHours = intervalHoursOf(c.personaIntervalHours)
  const personaInfo = nextRunAtForInterval({ now, lastMs: o.lastPersonaAtMs, intervalHours: personaHours })
  const persona = {
    enabled: personaEnabled,
    intervalHours: personaHours,
    lastAt: personaInfo.lastAt,
    nextRunAt: personaEnabled ? personaInfo.nextRunAt : null,
    overdue: personaEnabled ? personaInfo.overdue : false,
  }

  return {
    checkedAt,
    patrol: {
      enabled: patrolEnabled,
      hour,
      lastDay,
      lastAt,
      nextRunAt: nextRunAtPatrol,
      overdue: overduePatrol,
    },
    backup,
    persona,
  }
}
