import { expect, test } from 'vitest'
import { DEFAULT_CONDITIONS } from '../constants/defaultFurniture'
import { checkConditions, overLoanArea } from './conditions'

test('조건에 맞으면 빈 배열, 비어 있으면 표시하지 않는다', () => {
  expect(checkConditions({ deposit: 28000, pyeong: 24 }, DEFAULT_CONDITIONS)).toEqual([])
  expect(checkConditions({ deposit: null, pyeong: 24 }, DEFAULT_CONDITIONS)).toBeNull()
  expect(checkConditions({ deposit: 28000, pyeong: null }, DEFAULT_CONDITIONS)).toBeNull()
})

test('벗어난 이유를 추가사항의 문구대로 적는다', () => {
  expect(checkConditions({ deposit: 32000, pyeong: 18 }, DEFAULT_CONDITIONS)).toEqual(['보증금 2,000만 원 초과', '3평 작음'])
  expect(checkConditions({ deposit: 30000, pyeong: 34.5 }, DEFAULT_CONDITIONS)).toEqual(['2.5평 큼'])
})

test('비운 조건은 보지 않는다', () => {
  expect(checkConditions({ deposit: 99999, pyeong: 10 }, { max_deposit: null, min_pyeong: null, max_pyeong: 32 })).toEqual([])
})

test('전용면적 85㎡ 초과', () => {
  expect(overLoanArea({ exclusive_area: 84.9 })).toBe(false)
  expect(overLoanArea({ exclusive_area: 85.1 })).toBe(true)
  expect(overLoanArea({ exclusive_area: null })).toBe(false)
})
