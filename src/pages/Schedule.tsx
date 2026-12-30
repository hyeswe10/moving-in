import { useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { DateInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { SaveStatus } from '../components/SaveStatus'
import { ScheduleRow } from '../components/ScheduleRow'
import { Sheet } from '../components/Sheet'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useMoveDate, useStore } from '../hooks/useStore'
import { daysBetween, formatDate, getDueDate, groupSchedules, today, type ScheduleView } from '../lib/dates'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Schedule as Row } from '../types'

const FILTERS = [
  { value: 'left', label: '남은 일' },
  { value: 'done', label: '완료' },
  { value: 'all', label: '전체' },
]

const blank: Row = {
  id: '', title: '', days_before: null, due_date: null, done_date: null, memo: null, sort_order: 100, created_at: '',
}

const fromMove = (days: number) => (days > 0 ? `이사 ${days}일 전` : days === 0 ? '이사 당일' : `이사 ${-days}일 후`)

const ScheduleSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const store = useStore()
  const moveDate = useMoveDate()
  const { row, set, exists, missing, state, retry } = useAutoSave('schedules', id, blank, ['title'])
  const due = getDueDate(row, moveDate)

  const remove = async () => {
    onClose()
    toast('일정을 지웠어요', () => store.create('schedules', row, true))
    if (!(await store.remove('schedules', id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }

  return (
    <Sheet title={exists ? '일정 수정' : '일정 추가'} side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <label className="field">
        <span className="field-label">할 일</span>
        <input type="text" value={row.title} onChange={(e) => set({ title: e.target.value })} />
        {(missing || !exists) && <span className="note">할 일을 적으면 저장돼요</span>}
      </label>
      <div className="field">
        <p className="field-label">마감일</p>
        <DateInput label="마감일" value={due} onChange={(due_date) => set({ due_date })} />
        {row.days_before !== null && (
          <p className="note">
            {row.due_date ? '직접 고친 마감일' : `${fromMove(row.days_before)} · 자동 계산`}
            {row.due_date && (
              <button type="button" className="text-button" onClick={() => set({ due_date: null })}>
                자동 계산으로 되돌리기
              </button>
            )}
          </p>
        )}
      </div>
      <div className={row.done_date ? 'done-box is-done' : 'done-box'}>
        <label className="check-line">
          <input
            type="checkbox"
            checked={Boolean(row.done_date)}
            onChange={(e) => {
              const before = row.done_date
              set({ done_date: e.target.checked ? today() : null })
              if (before) toast('완료 날짜를 지웠어요', () => store.edit('schedules', id, { done_date: before }, true))
            }}
          />
          완료했어요
        </label>
        {row.done_date && (
          <>
            <p className="field-label">완료 날짜</p>
            <DateInput label="완료 날짜" required max={today()} value={row.done_date} onChange={(done_date) => set({ done_date })} />
          </>
        )}
      </div>
      <label className="field">
        <span className="field-label">메모</span>
        <textarea rows={3} value={row.memo ?? ''} onChange={(e) => set({ memo: e.target.value || null })} />
      </label>
      {exists && (
        <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
          일정 삭제
        </button>
      )}
    </Sheet>
  )
}

export const Schedule = () => {
  const { schedules } = useData()
  const moveDate = useMoveDate()
  const [filter, setFilter] = useState('left')
  const [openId, setOpenId] = useState<string | null>(null)
  const now = today()
  const { late, done, todo } = groupSchedules(schedules, moveDate, now)
  const left = moveDate ? daysBetween(now, moveDate) : null

  const list = (views: ScheduleView[]) =>
    views.length > 0 && (
      <ul className="rows panel">
        {views.map((v) => (
          <ScheduleRow key={v.item.id} view={v} onOpen={() => setOpenId(v.item.id)} />
        ))}
      </ul>
    )
  const showLeft = filter !== 'done'
  const showDone = filter !== 'left'
  const count = (showLeft ? late.length + todo.length : 0) + (showDone ? done.length : 0)

  return (
    <>
      <PageHeader title="일정" back="/">
        <span className="count">
          {done.length}/{schedules.length} 완료
        </span>
      </PageHeader>
      <div className="page is-narrow stack">
        <p className="lead">
          {moveDate && left !== null
            ? `${left > 0 ? `이사까지 ${left}일` : left === 0 ? '오늘 이사해요' : `이사한 지 ${-left}일`}, ${formatDate(moveDate)}`
            : '홈에서 이사 날짜를 정하면 마감일이 자동으로 정해져요'}
        </p>
        <ChoiceButtons label="보기" required options={FILTERS} value={filter} onChange={(v) => v && setFilter(v)} />
        {showLeft && list(late)}
        {showDone && list(done)}
        {showLeft && list(todo)}
        {!count && <p className="empty">{filter === 'done' ? '아직 끝낸 일이 없어요' : '남은 일정이 없어요'}</p>}
        <div className="sticky-action">
          <button type="button" className="button is-primary" onClick={() => setOpenId(uuid())}>
            + 일정 추가
          </button>
        </div>
      </div>
      {openId && <ScheduleSheet key={openId} id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
