import { expect, test } from 'vitest'
import { DEFAULT_MOVE_DATE, defaultSchedules } from '../constants/defaultSchedules'
import type { Schedule } from '../types'
import { getDueDate, groupSchedules, viewSchedule } from './dates'

const row = (p: Partial<Schedule>): Schedule => ({
  id: 'a', title: '', days_before: null, due_date: null, done_date: null, memo: null, sort_order: 0, created_at: '', ...p,
})

test('기획서 기본 일정표의 마감일 18개와 같다', () => {
  expect(defaultSchedules.map((s) => getDueDate({ ...s, due_date: null }, DEFAULT_MOVE_DATE))).toEqual([
    '2026-12-31', '2026-12-31', '2026-12-31', '2027-01-14', '2027-01-15', '2027-01-18', '2027-01-18', '2027-01-20',
    '2027-01-20', '2027-02-05', '2027-02-05', '2027-02-12', '2027-02-19', '2027-02-19', '2027-02-25', '2027-02-26',
    '2027-02-26', '2027-03-02',
  ])
})

test('직접 고친 마감일은 이사 날짜가 바뀌어도 그대로다', () => {
  expect(getDueDate(row({ days_before: 7, due_date: '2027-01-01' }), '2027-05-01')).toBe('2027-01-01')
  expect(getDueDate(row({ days_before: 7 }), null)).toBeNull()
})

test('남은 날과 완료 문구', () => {
  const text = (p: Partial<Schedule>) => viewSchedule(row({ due_date: '2027-01-15', ...p }), null, '2027-01-14').text
  expect(text({})).toBe('1월 15일 (금) · 1일 남음')
  expect(text({ due_date: '2027-01-14' })).toBe('1월 14일 (목) · 오늘')
  expect(text({ due_date: '2027-01-12' })).toBe('1월 12일 (화) · 2일 지남')
  expect(text({ done_date: '2027-01-15' })).toBe('1월 15일 완료')
  expect(text({ done_date: '2027-01-18' })).toBe('1월 18일 완료 · 3일 늦게 완료')
})

test('지난 일, 완료, 남은 일로 나눈다', () => {
  const g = groupSchedules(
    [row({ id: 'todo', due_date: '2027-02-01' }), row({ id: 'late', due_date: '2027-01-01' }), row({ id: 'done', done_date: '2027-01-01' }), row({ id: 'none' })],
    null, '2027-01-14',
  )
  expect([g.late, g.done, g.todo].map((l) => l.map((v) => v.item.id))).toEqual([['late'], ['done'], ['todo', 'none']])
})
