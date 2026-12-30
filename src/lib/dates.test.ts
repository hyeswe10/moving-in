import { expect, test } from 'vitest'
import { DEFAULT_MOVE_DATE, defaultSchedules } from '../constants/defaultSchedules'
import type { Paper, Schedule } from '../types'
import { getDueDate, groupSchedules, viewSchedule, viewStage } from './dates'

const row = (p: Partial<Schedule>): Schedule => ({
  id: 'a', title: '', days_before: null, due_date: null, done_date: null, memo: null, sort_order: 0, created_at: '', ...p,
})

test('기본 일정 22개의 마감일이 기획서와 추가사항 2-5의 표와 같다', () => {
  expect(defaultSchedules.map((s) => getDueDate({ ...s, due_date: null }, DEFAULT_MOVE_DATE))).toEqual([
    '2026-12-31', '2026-12-31', '2026-12-31', '2027-01-14', '2027-01-15', '2027-01-17', '2027-01-18', '2027-01-18',
    '2027-01-20', '2027-01-20', '2027-01-31', '2027-02-05', '2027-02-05', '2027-02-05', '2027-02-12', '2027-02-19',
    '2027-02-19', '2027-02-25', '2027-02-26', '2027-02-26', '2027-03-02', '2027-03-05',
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

test('계약·서류 49개의 언제까지가 기획서와 추가사항의 표와 같다', async () => {
  const { defaultPapers } = await import('../constants/defaultPapers')
  const when = (s: number) =>
    viewStage(
      defaultPapers.filter((p) => p.stage === s).map((p) => ({ ...p, id: p.title, due_date: null, is_done: false, created_at: '' })),
      DEFAULT_MOVE_DATE,
      '2026-12-28',
    ).views.map((v) => `${v.item.title} ${v.when}`)
  expect(defaultPapers).toHaveLength(49)
  expect(defaultPapers.map((p) => p.title)).not.toContain('기존 전세대출')
  expect(defaultPapers.map((p) => p.title)).not.toContain('선순위 보증금')
  expect(when(1)).toEqual(['해지 통보 기록 12/31까지', '계약 종료일 12/31까지', '보증금 반환 약속 12/31까지', '보증금을 못 받을 때 필요할 때'])
  expect(when(2).slice(0, 2)).toEqual(['대출 종류와 명의 1/8까지', '둘의 돈 나누기 1/8까지'])
  expect(when(2)).toContain('관리사무소 확인 1/14까지')
  expect(when(3)[0]).toBe('신분증·도장 1/14까지')
  expect(when(5).slice(0, 2)).toEqual(['가구 치수 1/17까지', '이사업체 견적 1/20까지'])
  expect(when(6).every((w) => w.endsWith('2/26 당일'))).toBe(true)
  expect(when(7)).toContain('현관 비밀번호 변경 2/27까지')
})

test('단계는 날짜 순서로 놓고, 날짜 없는 항목은 맨 뒤이며 지난 항목으로 세지 않는다', () => {
  const paper = (p: Partial<Paper>): Paper => ({
    id: p.title ?? '', stage: 1, title: '', hint: null, days_before: null, due_date: null, is_done: false, sort_order: 0, created_at: '', ...p,
  })
  const stage = viewStage(
    [paper({ title: '없음', sort_order: 1 }), paper({ title: '늦음', days_before: 10, sort_order: 2 }), paper({ title: '이름', days_before: 30, sort_order: 3 }), paper({ title: '끝', days_before: 30, is_done: true, sort_order: 4 })],
    '2027-02-26',
    '2027-02-01',
  )
  expect(stage.views.map((v) => v.item.title)).toEqual(['이름', '끝', '늦음', '없음'])
  expect(stage.views.map((v) => v.late)).toEqual([true, false, false, false])
  expect(stage.until).toBe('2/16까지')
  expect(stage.late).toBe(1)
})
