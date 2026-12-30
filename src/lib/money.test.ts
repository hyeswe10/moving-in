import { expect, test } from 'vitest'
import { defaultFurniture, defaultFurnitureBudget } from '../constants/defaultFurniture'
import type { Cost, Furniture, Item } from '../types'
import { costTotals, formatManwon, furnitureTotals } from './money'

const cost = (estimate: number | null, actual: number | null = null, is_paid = false): Cost => ({
  id: '', category: '가전', name: '', estimate, actual, is_paid, memo: null, created_at: '',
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

const furn = (estimate: number | null, status: Furniture['status'] = '보는 중', actual: number | null = null): Furniture => ({
  id: '', name: '', room: null, estimate, actual, status, width_cm: null, depth_cm: null, height_cm: null, shop: null,
  delivery_date: null, memo: null, sort_order: 0, created_at: '',
})

test('처음 채운 가구: 예산 6,000,000, 합계 5,000,000, 남은 예산 1,000,000', () => {
  const list = defaultFurniture.map((f) => furn(f.estimate))
  expect(furnitureTotals(list, defaultFurnitureBudget)).toMatchObject({ total: 5000000, remaining: 1000000 })
})

test('구매 완료는 실제 금액(비면 예상), 예산을 넘으면 음수', () => {
  expect(furnitureTotals([furn(100, '구매 완료', 150), furn(50, '구매 완료'), furn(30, '결정', 999)], 100)).toEqual({
    total: 230, estimate: 180, spent: 200, left: 30, remaining: -130,
  })
})

test('가구 금액은 비용 탭에 한 번만 더해진다', () => {
  const t = costTotals([cost(1000)], [item(10)], [furn(500), furn(200, '구매 완료', 250)])
  expect(t).toEqual({ estimate: 1000 + 10 + 700, spent: 250, left: 1000 + 10 + 500 })
})
