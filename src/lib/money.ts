import type { Cost, Item } from '../types'

export const won = (n: number) => n.toLocaleString('ko-KR')

/** 만 원 단위 숫자를 1억 5,000만 원처럼 풀어 쓴다 */
export const formatManwon = (manwon: number) => {
  const eok = Math.floor(manwon / 10000)
  const rest = manwon % 10000
  if (!eok) return `${won(rest)}만 원`
  return rest ? `${eok}억 ${won(rest)}만 원` : `${eok}억 원`
}

const sum = (list: (number | null)[]) => list.reduce<number>((a, b) => a + (b ?? 0), 0)

export const itemTotals = (items: Item[]) => {
  const buy = items.filter((i) => i.kind === 'buy')
  return {
    estimate: sum(buy.map((i) => i.price)),
    spent: sum(buy.filter((i) => i.is_done).map((i) => i.price)),
    left: sum(buy.filter((i) => !i.is_done).map((i) => i.price)),
  }
}

export const costTotals = (costs: Cost[], items: Item[]) => {
  const buy = itemTotals(items)
  return {
    estimate: sum(costs.map((c) => c.estimate)) + buy.estimate,
    spent: sum(costs.filter((c) => c.is_paid).map((c) => c.actual ?? c.estimate)) + buy.spent,
    left: sum(costs.filter((c) => !c.is_paid).map((c) => c.estimate)) + buy.left,
  }
}
