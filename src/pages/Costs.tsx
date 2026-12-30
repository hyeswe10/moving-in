import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { NumberInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { SaveStatus } from '../components/SaveStatus'
import { Sheet } from '../components/Sheet'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useStore } from '../hooks/useStore'
import { costTotals, furnitureTotals, itemTotals, won } from '../lib/money'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Cost } from '../types'

/** 가구는 가구 탭에만 적는다 (추가사항 2-2) */
const CATEGORIES = ['가전', '수리비', '이사비', '중개보수', '청소', '기타']
const options = CATEGORIES.map((c) => ({ value: c, label: c }))

const blank: Cost = {
  id: '', category: '', name: '', estimate: null, actual: null, is_paid: false, memo: null, created_at: '',
}

const CostSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const store = useStore()
  const { row, set, exists, missing, state, retry } = useAutoSave('costs', id, blank, ['category', 'name'])
  const remove = async () => {
    onClose()
    toast('비용을 지웠어요', () => store.create('costs', row, true))
    if (!(await store.remove('costs', id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }
  return (
    <Sheet title={exists ? '비용 수정' : '비용 추가'} side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <div className="field">
        <p className="field-label">종류</p>
        <ChoiceButtons label="종류" required options={options} value={row.category} onChange={(c) => c && set({ category: c })} />
      </div>
      <label className="field">
        <span className="field-label">이름</span>
        <input type="text" placeholder="도배" value={row.name} onChange={(e) => set({ name: e.target.value })} />
        {(missing || !exists) && <span className="note">종류와 이름을 모두 채우면 저장돼요</span>}
      </label>
      <div className="field">
        <p className="field-label">예상 금액 / 실제 금액</p>
        <div className="field-pair">
          <NumberInput label="예상 금액" unit="원" value={row.estimate} onChange={(estimate) => set({ estimate })} />
          <NumberInput label="실제 금액" unit="원" value={row.actual} onChange={(actual) => set({ actual })} />
        </div>
      </div>
      <label className="check-line">
        <input type="checkbox" checked={row.is_paid} onChange={(e) => set({ is_paid: e.target.checked })} />
        돈을 냈어요
      </label>
      <label className="field">
        <span className="field-label">메모</span>
        <textarea rows={3} value={row.memo ?? ''} onChange={(e) => set({ memo: e.target.value || null })} />
        {row.category === '수리비' && (
          <span className="note">집주인이 내기로 한 수리는 금액을 비우고 약속한 내용을 적어 두세요</span>
        )}
      </label>
      {exists && (
        <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
          비용 삭제
        </button>
      )}
    </Sheet>
  )
}

export const Costs = () => {
  const store = useStore()
  const { costs, items, furniture } = useData()
  const [openId, setOpenId] = useState<string | null>(null)
  const total = costTotals(costs, items, furniture)

  const amount = (c: Cost) => {
    const n = c.is_paid ? (c.actual ?? c.estimate) : c.estimate
    return n === null ? '–' : won(n)
  }

  return (
    <>
      <PageHeader title="비용">
        <span className="count">단위: 원</span>
      </PageHeader>
      <div className="page is-narrow stack">
        <dl className="totals">
          <div className="is-main">
            <dt>예상 합계</dt>
            <dd>{won(total.estimate)}</dd>
          </div>
          <div>
            <dt>쓴 금액</dt>
            <dd>{won(total.spent)}</dd>
          </div>
          <div>
            <dt>남은 금액</dt>
            <dd>{won(total.left)}</dd>
          </div>
        </dl>
        {!costs.length && <p className="panel empty">가전, 수리비, 이사비처럼 이사하면서 드는 돈을 적어 보세요. 가구는 가구 탭에 적고, 보증금은 넣지 않아요.</p>}
        {CATEGORIES.map((category) => {
          const rows = costs
            .filter((c) => c.category === category)
            .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
          if (!rows.length) return null
          return (
            <section key={category} className="panel">
              <h2>{category}</h2>
              <ul className="rows">
                {rows.map((c) => (
                  <li key={c.id} className="row">
                    <label className="row-check">
                      <input
                        type="checkbox"
                        aria-label={`${c.name} 돈을 냈어요`}
                        checked={c.is_paid}
                        onChange={() => store.edit('costs', c.id, { is_paid: !c.is_paid }, true)}
                      />
                    </label>
                    <button type="button" className="row-body is-cost" onClick={() => setOpenId(c.id)}>
                      <span>
                        <span className="row-title">{c.name}</span>
                        {c.is_paid && c.actual !== null && c.estimate !== null && c.actual !== c.estimate && (
                          <span className="row-sub">예상 {won(c.estimate)}</span>
                        )}
                        {c.memo && <span className="row-sub">{c.memo}</span>}
                      </span>
                      <b>{amount(c)}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        <div className="panel linked-totals">
          <Link to="/items?view=buy" className="cost-items">
            이사 물건의 살 것 <b>{won(itemTotals(items).estimate)}</b>
          </Link>
          <Link to="/items" className="cost-items">
            가구 합계 <b>{won(furnitureTotals(furniture).total)}</b>
          </Link>
        </div>
        <div className="sticky-action">
          <button type="button" className="button is-primary" onClick={() => setOpenId(uuid())}>
            + 비용 추가
          </button>
        </div>
      </div>
      {openId && <CostSheet key={openId} id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
