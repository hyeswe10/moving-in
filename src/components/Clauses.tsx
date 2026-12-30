import { useState } from 'react'
import { defaultClauses } from '../constants/defaultClauses'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useStore } from '../hooks/useStore'
import { clauseText, copyText, hasBlank } from '../lib/clauses'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Clause } from '../types'
import { Icon } from './Icon'
import { SaveStatus } from './SaveStatus'
import { Confirm, Sheet } from './Sheet'

const blank: Clause = {
  id: '', default_key: null, is_required: false, title: '', body: '', is_agreed: false, sort_order: 100, created_at: '',
}

const ClauseSheet = ({ id, sortOrder, onClose }: { id: string; sortOrder: number; onClose: () => void }) => {
  const store = useStore()
  const { row, set, exists, missing, state, retry } = useAutoSave('clauses', id, { ...blank, sort_order: sortOrder }, [
    'title',
    'body',
  ])
  const original = defaultClauses.find((c) => c.key === row.default_key)
  const changed = original && (original.title !== row.title || original.body !== row.body)

  const remove = async () => {
    onClose()
    toast('문구를 지웠어요', () => store.create('clauses', row, true))
    if (!(await store.remove('clauses', id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }

  return (
    <Sheet title={exists ? '특약 수정' : '특약 추가'} side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <label className="field">
        <span className="field-label">이름</span>
        <input type="text" value={row.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <label className="field">
        <span className="field-label">문구</span>
        <textarea rows={6} value={row.body} onChange={(e) => set({ body: e.target.value })} />
        {(missing || !exists) && <span className="note">이름과 문구를 적으면 저장돼요</span>}
        {hasBlank(row.body) && <span className="note">O로 비운 날짜와 금액은 계약에 맞게 채워 주세요</span>}
      </label>
      <label className="check-line">
        <input type="checkbox" checked={row.is_required} onChange={(e) => set({ is_required: e.target.checked }, true)} />
        필수 특약
      </label>
      {changed && (
        <button
          type="button"
          className="button"
          onClick={() => set({ title: original.title, body: original.body }, true)}
        >
          처음 문구로
        </button>
      )}
      {exists && (
        <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
          문구 삭제
        </button>
      )}
    </Sheet>
  )
}

/** 계약하는 날 단계에 들어가는 특약 문구. 골라서 복사하고, 집주인이 동의하면 합의됨을 체크한다 */
export const Clauses = () => {
  const store = useStore()
  const clauses = [...useData().clauses].sort(
    (a, b) => a.sort_order - b.sort_order || Date.parse(a.created_at) - Date.parse(b.created_at),
  )
  const [picked, setPicked] = useState<string[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const [blankCheck, setBlankCheck] = useState<Clause[] | null>(null)
  const chosen = clauses.filter((c) => picked.includes(c.id))
  const left = clauses.filter((c) => c.is_required && !c.is_agreed).length
  const hasRequired = clauses.some((c) => c.is_required)

  const copy = async (list: Clause[], checked = false) => {
    if (!checked && list.some((c) => hasBlank(c.body))) return setBlankCheck(list)
    setBlankCheck(null)
    if (await copyText(clauseText(list))) {
      toast(list.length > 1 ? `${list.length}개를 복사했어요` : '복사했어요')
      if (list.length > 1) setPicked([])
    } else toast('복사하지 못했어요. 문구를 길게 눌러 직접 복사해 주세요')
  }
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <section className="clauses" aria-labelledby="clauses-title">
      <div className="clauses-head">
        <h3 id="clauses-title">특약 문구</h3>
        {hasRequired && (
          <span className={left ? 'clauses-left is-warn' : 'clauses-left'}>
            {left ? `필수 특약 ${left}개가 남았어요` : '필수 특약을 모두 합의했어요'}
          </span>
        )}
      </div>
      <p className="clauses-guide">예시 문구입니다. 서명 전에 중개사나 대한법률구조공단(132)에 확인하세요.</p>

      <ul className="clause-list">
        {clauses.map((c) => (
          <li key={c.id} className={c.is_agreed ? 'clause is-agreed' : 'clause'}>
            <div className="clause-top">
              <label className="clause-pick">
                <input
                  type="checkbox"
                  checked={picked.includes(c.id)}
                  onChange={() => toggle(c.id)}
                  aria-label={`${c.title} 고르기`}
                />
                <span className="clause-title">{c.title}</span>
                {c.is_required && <span className="tag">필수</span>}
              </label>
              <button type="button" className="icon-button" aria-label={`${c.title} 수정`} onClick={() => setOpenId(c.id)}>
                <Icon name="edit" />
              </button>
            </div>
            <p className="clause-body">{c.body}</p>
            <div className="clause-actions">
              <button
                type="button"
                className="chip"
                aria-pressed={c.is_agreed}
                onClick={() => store.edit('clauses', c.id, { is_agreed: !c.is_agreed }, true)}
              >
                {c.is_agreed ? '✓ 합의됨' : '합의됨'}
              </button>
              <button type="button" className="chip" onClick={() => void copy([c])}>
                복사
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="clauses-foot">
        <button type="button" className="text-button" onClick={() => setOpenId(uuid())}>
          + 문구 추가
        </button>
        <button type="button" className="button is-primary" disabled={!chosen.length} onClick={() => void copy(chosen)}>
          {chosen.length ? `고른 문구 ${chosen.length}개 복사` : '문구를 골라 복사'}
        </button>
      </div>

      {openId && (
        <ClauseSheet
          key={openId}
          id={openId}
          sortOrder={Math.max(0, ...clauses.map((c) => c.sort_order)) + 1}
          onClose={() => setOpenId(null)}
        />
      )}
      {blankCheck && (
        <Confirm
          title="빈칸 확인"
          text="빈칸을 채웠는지 확인해 주세요. O로 비운 날짜나 금액이 남아 있어요."
          action="그대로 복사"
          tone="primary"
          onConfirm={() => void copy(blankCheck, true)}
          onClose={() => setBlankCheck(null)}
        />
      )}
    </section>
  )
}
