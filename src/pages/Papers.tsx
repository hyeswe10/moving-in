import { useState } from 'react'
import { Clauses } from '../components/Clauses'
import { FoldSection } from '../components/FoldSection'
import { Icon } from '../components/Icon'
import { DateInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { SaveStatus } from '../components/SaveStatus'
import { Sheet } from '../components/Sheet'
import { CLAUSE_STAGE, STAGES } from '../constants/defaultPapers'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useMoveDate, useStore } from '../hooks/useStore'
import { getDueDate, today, viewStage } from '../lib/dates'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Paper } from '../types'

const fromMove = (days: number) => (days > 0 ? `이사 ${days}일 전` : days === 0 ? '이사 당일' : `이사 ${-days}일 후`)

const PaperSheet = ({ blank, onClose }: { blank: Paper; onClose: () => void }) => {
  const store = useStore()
  const moveDate = useMoveDate()
  const { row, set, exists, missing, state, retry } = useAutoSave('papers', blank.id, blank, ['title'])
  const due = getDueDate(row, moveDate)
  const remove = async () => {
    onClose()
    toast('항목을 지웠어요', () => store.create('papers', row, true))
    if (!(await store.remove('papers', row.id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }
  return (
    <Sheet title={exists ? '항목 수정' : '항목 추가'} side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <label className="field">
        <span className="field-label">항목</span>
        <input type="text" value={row.title} onChange={(e) => set({ title: e.target.value })} />
        {(missing || !exists) && <span className="note">항목 이름을 적으면 저장돼요</span>}
      </label>
      <label className="field">
        <span className="field-label">설명</span>
        <textarea rows={3} value={row.hint ?? ''} onChange={(e) => set({ hint: e.target.value || null })} />
      </label>
      <div className="field">
        <p className="field-label">언제까지</p>
        <DateInput label="언제까지" value={due} onChange={(due_date) => set({ due_date })} />
        <p className="note">
          {row.due_date
            ? '직접 고친 날짜'
            : row.days_before !== null
              ? `${fromMove(row.days_before)} · 이사 날짜에 맞춰 자동 계산`
              : '날짜가 없으면 필요할 때로 보여요'}
          {row.due_date && (
            <button type="button" className="text-button" onClick={() => set({ due_date: null })}>
              {row.days_before !== null ? '자동 계산으로 되돌리기' : '날짜 지우기'}
            </button>
          )}
        </p>
      </div>
      {exists && (
        <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
          항목 삭제
        </button>
      )}
    </Sheet>
  )
}

export const Papers = () => {
  const store = useStore()
  const { papers } = useData()
  const moveDate = useMoveDate()
  const [open, setOpen] = useState<Paper | null>(null)
  const now = today()
  const stages = STAGES.map((title, i) => ({
    title: `${i + 1}. ${title}`,
    stage: i + 1,
    ...viewStage(
      papers.filter((p) => p.stage === i + 1),
      moveDate,
      now,
    ),
  }))
  // 처음 열 때 아직 안 끝난 첫 단계만 펼친다
  const [firstOpen] = useState(() => stages.find((s) => s.views.some((v) => !v.item.is_done))?.stage)

  return (
    <>
      <PageHeader title="계약·서류">
        <span className="count">
          {papers.filter((p) => p.is_done).length}/{papers.length} 완료
        </span>
      </PageHeader>
      <div className="page is-narrow stack">
        {stages.map((s) => (
          <FoldSection
            key={s.stage}
            title={s.title}
            sub={
              s.late
                ? { text: `${s.until ?? ''} · ${s.late}개 지남`, warn: true }
                : s.until
                  ? { text: s.until }
                  : null
            }
            side={`${s.views.filter((v) => v.item.is_done).length}/${s.views.length}`}
            defaultOpen={s.stage === firstOpen}
          >
            <ul className="rows">
              {s.views.map(({ item: p, when, late }) => (
                <li key={p.id} className={p.is_done ? 'row is-done' : late ? 'row is-late' : 'row'}>
                  <label className="row-label">
                    <span className="row-check">
                      <input
                        type="checkbox"
                        checked={p.is_done}
                        onChange={() => store.edit('papers', p.id, { is_done: !p.is_done }, true)}
                      />
                    </span>
                    <span className="row-body">
                      <span className="row-title">{p.title}</span>
                      <span className="row-sub">
                        <b className="row-when">{late ? `${when} · 지남` : when}</b>
                        {p.hint && ` · ${p.hint}`}
                      </span>
                    </span>
                  </label>
                  <button type="button" className="icon-button" aria-label={`${p.title} 수정`} onClick={() => setOpen(p)}>
                    <Icon name="edit" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="text-button"
              onClick={() =>
                setOpen({
                  id: uuid(), stage: s.stage, title: '', hint: null, days_before: null, due_date: null, is_done: false,
                  created_at: '', sort_order: Math.max(0, ...s.views.map((v) => v.item.sort_order)) + 1,
                })
              }
            >
              + 항목 추가
            </button>
            {s.stage === CLAUSE_STAGE && <Clauses />}
          </FoldSection>
        ))}
        <p className="footnote">
          언제까지는 이사 날짜에 맞춰 바뀌어요.
          <br />
          2026년 12월 28일 기준 · 계약 전 공식 기관에서 다시 확인하세요
        </p>
      </div>
      {open && <PaperSheet key={open.id} blank={open} onClose={() => setOpen(null)} />}
    </>
  )
}
