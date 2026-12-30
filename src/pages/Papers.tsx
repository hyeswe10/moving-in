import { useState } from 'react'
import { FoldSection } from '../components/FoldSection'
import { Icon } from '../components/Icon'
import { PageHeader } from '../components/PageHeader'
import { SaveStatus } from '../components/SaveStatus'
import { Sheet } from '../components/Sheet'
import { STAGES } from '../constants/defaultPapers'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useStore } from '../hooks/useStore'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Paper } from '../types'

const PaperSheet = ({ blank, onClose }: { blank: Paper; onClose: () => void }) => {
  const store = useStore()
  const { row, set, exists, missing, state, retry } = useAutoSave('papers', blank.id, blank, ['title'])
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
  const [open, setOpen] = useState<Paper | null>(null)
  const stages = STAGES.map((title, i) => ({
    title: `${i + 1}. ${title}`,
    stage: i + 1,
    rows: papers
      .filter((p) => p.stage === i + 1)
      .sort((a, b) => a.sort_order - b.sort_order || Date.parse(a.created_at) - Date.parse(b.created_at)),
  }))
  // 처음 열 때 아직 안 끝난 첫 단계만 펼친다
  const [firstOpen] = useState(() => stages.find((s) => s.rows.some((r) => !r.is_done))?.stage)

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
            side={`${s.rows.filter((r) => r.is_done).length}/${s.rows.length}`}
            defaultOpen={s.stage === firstOpen}
          >
            <ul className="rows">
              {s.rows.map((p) => (
                <li key={p.id} className={p.is_done ? 'row is-done' : 'row'}>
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
                      {p.hint && <span className="row-sub">{p.hint}</span>}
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
                  id: uuid(), stage: s.stage, title: '', hint: null, is_done: false, created_at: '',
                  sort_order: Math.max(0, ...s.rows.map((r) => r.sort_order)) + 1,
                })
              }
            >
              + 항목 추가
            </button>
          </FoldSection>
        ))}
        <p className="footnote">2026년 12월 28일 기준 · 계약 전 공식 기관에서 다시 확인하세요</p>
      </div>
      {open && <PaperSheet key={open.id} blank={open} onClose={() => setOpen(null)} />}
    </>
  )
}
