// 遗忘曲线标定（纯函数，供 CurveChart 与回归测试共用）
/**
 * 实测点是「平均强度」（0~10），理论遗忘曲线是「保留率」（0~1）。
 * 之前两者共用把 0~1 当满刻度的 y(s)，强度 >1 的点直接画出画布。
 * 这里按数据最大值（至少 2）定标，两条线都在画布内。
 */
export function curveScale(pts) {
  const vals = (pts || []).map((p) => Number(p?.avg_strength) || 0)
  const maxS = Math.max(2, ...vals)
  return { minS: 0, maxS }
}

/** 给定值 s、刻度 maxS、画布参数，返回 SVG 的 y 坐标（顶部小、底部大）。 */
export function curveY(s, maxS, H, PAD) {
  const m = Math.max(1e-9, Number(maxS) || 2)
  const v = Math.max(0, Math.min(m, Number(s) || 0))
  return H - PAD - (v / m) * (H - PAD * 2)
}
