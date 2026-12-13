// 分页游标（审查修复）：offset 存在 ref 里的纯逻辑对象，不进 useCallback 依赖。
// 旧实现把 items.length 写进依赖，加载更多后回调身份变化、effect 重跑，
// 列表被重置回第一页。现在：回调依赖稳定（只依赖 tab/筛选），
// offset 由 pager 内部推进；append=false（切 tab/改筛选/手动刷新）时归零。
// 抽成纯模块是为了能在 smoke 里直接 import 测三页连续加载与筛选切换。
export function createPager() {
  let offset = 0
  return {
    /** 本次请求用的 offset：append 沿用当前值，否则归零重查第一页。 */
    requestOffset(append) {
      if (!append) offset = 0
      return offset
    },
    /** 请求成功后按实际返回条数推进。 */
    advance(count) {
      offset += Math.max(0, Number(count) || 0)
      return offset
    },
    get offset() { return offset },
  }
}
