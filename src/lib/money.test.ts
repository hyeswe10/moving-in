import { expect, test } from 'vitest'
import type { Cost, Item } from '../types'
import { costTotals, formatManwon } from './money'

const cost = (estimate: number | null, actual: number | null = null, is_paid = false): Cost => ({
  id: '', category: '가구', name: '', estimate, actual, is_paid, memo: null, created_at: '',
})
const item = (price: number | null, is_done = false, kind: Item['kind'] = 'buy'): Item => ({
  id: '', kind, name: '', price, memo: null, is_done, created_at: '',
})

test('기획서 비용 화면의 합계와 같다', () => {
  const costs = [cost(350000), cost(120000), cost(200000, 180000, true), cost(600000)]
  expect(costTotals(costs, [item(130000)])).toEqual({ estimate: 1400000, spent: 180000, left: 1200000 })
})

test('실제 금액이 비면 예상 금액을 쓰고, 산 물건은 쓴 금액에 넣는다', () => {
  expect(costTotals([cost(50000, null, true)], [item(1000, true), item(null), item(9999, false, 'toss')])).toEqual({
    estimate: 51000, spent: 51000, left: 0,
  })
})

test('만 원 단위를 풀어 쓴다', () => {
  expect(formatManwon(15000)).toBe('1억 5,000만 원')
  expect(formatManwon(20000)).toBe('2억 원')
  expect(formatManwon(8000)).toBe('8,000만 원')
})
