import type { Cost, Furniture, Item } from '../types'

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

const bought = (f: Furniture) => f.status === '구매 완료'

/**
 * 가구 합계: 구매 완료는 실제 금액(비면 예상 금액), 나머지는 예상 금액.
 * estimate/spent/left는 비용 탭에 더하는 값이다.
 */
export const furnitureTotals = (furniture: Furniture[], budget: number | null = null) => {
  const total = sum(furniture.map((f) => (bought(f) ? (f.actual ?? f.estimate) : f.estimate)))
  return {
    total,
    estimate: sum(furniture.map((f) => f.estimate)),
    spent: sum(furniture.filter(bought).map((f) => f.actual ?? f.estimate)),
    left: sum(furniture.filter((f) => !bought(f)).map((f) => f.estimate)),
    /** 예산에서 가구 합계를 뺀 값. 음수면 초과 */
    remaining: budget === null ? null : budget - total,
  }
}

/** 가구는 가구 탭에만 적으므로 비용 탭 합계에 한 번만 더한다 */
export const costTotals = (costs: Cost[], items: Item[], furniture: Furniture[] = []) => {
  const buy = itemTotals(items)
  const home = furnitureTotals(furniture)
  return {
    estimate: sum(costs.map((c) => c.estimate)) + buy.estimate + home.estimate,
    spent: sum(costs.filter((c) => c.is_paid).map((c) => c.actual ?? c.estimate)) + buy.spent + home.spent,
    left: sum(costs.filter((c) => !c.is_paid).map((c) => c.estimate)) + buy.left + home.left,
  }
}
