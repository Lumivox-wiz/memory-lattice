// 记忆星云 · 3D 投影（纯函数，供 graph3d 与回归测试共用）
export const CAM_F = 900

/**
 * 透视投影。分母设下限：极端角度/深度的 z2 不能把分母推到 0 或负数，
 * 否则 s 变负（半径 <0，canvas arc 抛 IndexSizeError）或除零（拖动换算 Infinity）。
 */
export function project3(x, y, z, view, cx, cy) {
  const cyw = Math.cos(view.yaw), syw = Math.sin(view.yaw)
  const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch)
  const x1 = x * cyw - z * syw
  const z1 = x * syw + z * cyw
  const y1 = y * cp - z1 * sp
  const z2 = y * sp + z1 * cp
  const denom = Math.max(60, CAM_F + z2 + 420)
  const s = Math.max(0.0001, (CAM_F / denom) * view.zoom)
  return { sx: cx + x1 * s, sy: cy + y1 * s, s, z: z2 }
}
