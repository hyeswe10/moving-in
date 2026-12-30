import { expect, test } from 'vitest'
import { defaultClauses } from '../constants/defaultClauses'
import { clauseText, hasBlank } from './clauses'

test('기획서의 특약 8개, 필수 4개', () => {
  expect(defaultClauses).toHaveLength(8)
  expect(defaultClauses.filter((c) => c.required)).toHaveLength(4)
})

test('여러 개를 고르면 번호를 붙여 빈 줄로 나눈다', () => {
  expect(clauseText([{ body: '가' }])).toBe('가')
  expect(clauseText([{ body: '가' }, { body: '나' }])).toBe('1. 가\n\n2. 나')
})

test('O로 비운 칸을 찾는다', () => {
  expect(hasBlank('계약금 전액을 O일 안에 반환한다.')).toBe(true)
  expect(hasBlank('보증금을 반환한다.')).toBe(false)
})
