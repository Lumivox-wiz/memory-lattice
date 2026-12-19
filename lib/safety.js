// 忆枢 · 敏感信息脱敏（纯函数，零依赖；写入、导入、召回/注入输出共用）
//
// 纪律：
//   - 只做**保守**识别：明确的敏感键值（rpc-secret / token / password / api_key 等）、
//     常见密钥前缀（sk- / ghp_ / AKIA / JWT）、URL 里的密码、Bearer 令牌、高熵随机串；
//   - 宁可漏一个不常见的写法，也不把普通记忆（例如纯小写十六进制提交号）整片打码；
//   - 打码结果固定为 `[已脱敏]`，重复调用幂等（不会越脱越短）。
const KEYWORDS = [
  'rpc[-_]?secret', 'api[-_]?key', 'apikey', 'access[-_]?key', 'private[-_]?key',
  'client[-_]?secret', 'auth[-_]?token', 'access[-_]?token', 'refresh[-_]?token',
  'secret', 'token', 'password', 'passwd', 'pwd', 'authorization', 'cookie',
  'session[-_]?id', 'sessionid', '密钥', '秘钥', '口令', '密码', '令牌',
].join('|')
const KV_RE = new RegExp(
  `(^|[^A-Za-z0-9_])((?:--)?(?:${KEYWORDS})[A-Za-z0-9_-]*\\s*(?:[:=：]|是|为)\\s*)(["']?)([A-Za-z0-9_\\-+/=.~!@#$%^&*()?]{3,})(\\3)`,
  'gim',
)
// 带引号的值允许空格（例如 password: "correct horse battery"）
const QUOTED_KV_RE = new RegExp(
  `(^|[^A-Za-z0-9_])((?:--)?(?:${KEYWORDS})[A-Za-z0-9_-]*\\s*(?:[:=：]|是|为)\\s*)(["'])([^"'\\r\\n]{1,512}?)(\\3)`,
  'gim',
)
const BEARER_RE = /\b(Bearer\s+)([A-Za-z0-9._~+/=-]{8,})/gi
const BASIC_RE = /\b(Basic\s+)([A-Za-z0-9+/=]{8,})/gi
const URL_CRED_RE = /\b([a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:)([^\s@/]+)(@)/gi
const PREFIX_RE = /\b(sk-|gh[pousr]_|github_pat_|xox[abprs]-|AKIA)([A-Za-z0-9_-]{12,})\b/g
const JWT_RE = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g
const RANDOM_RE = /\b[A-Za-z0-9_-]{24,}\b/g
const MASK = '[已脱敏]'

/**
 * 打码文本里的疑似敏感信息。
 * @param {string} text
 * @returns {{text:string, count:number}}
 */
export function redactSensitive(text) {
  let s = String(text ?? '')
  let count = 0
  if (!s) return { text: s, count: 0 }
  const sub = (re, fn) => {
    s = s.replace(re, (...args) => {
      const m = args[0]
      const next = fn(...args)
      if (next !== m) count++
      return next
    })
  }
  sub(BEARER_RE, (_m, lead, token) => token.includes(MASK) ? _m : `${lead}${MASK}`)
  sub(BASIC_RE, (_m, lead, token) => token.includes(MASK) ? _m : `${lead}${MASK}`)
  sub(URL_CRED_RE, (_m, lead, pass, at) => pass.includes(MASK) ? _m : `${lead}${MASK}${at}`)
  sub(QUOTED_KV_RE, (m, pre, lead, q, val) => val.trim().includes(MASK) ? m : `${pre}${lead}${q}${MASK}${q}`)
  sub(KV_RE, (m, pre, lead, q, val) => (val.includes(MASK) || val === 'Bearer' || val === 'Basic') ? m : `${pre}${lead}${q}${MASK}${q}`)
  sub(PREFIX_RE, (_m, prefix) => `${prefix}${MASK}`)
  sub(JWT_RE, () => MASK)
  sub(RANDOM_RE, (m) => {
    if (m.includes(MASK)) return m
    const hasLower = /[a-z]/.test(m), hasUpper = /[A-Z]/.test(m), hasDigit = /\d/.test(m)
    const mixedRandom = hasLower && hasUpper && hasDigit
    const symbolRandom = hasLower && hasDigit && /[+/=]/.test(m)
    return mixedRandom || symbolRandom ? MASK : m
  })
  return { text: s, count }
}

/** 只取打码后的字符串。 */
export function maskSensitive(text) {
  return redactSensitive(text).text
}
