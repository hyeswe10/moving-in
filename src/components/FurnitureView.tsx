import { useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { Icon } from '../components/Icon'
import { DateInput, NumberInput } from '../components/Inputs'
import { SaveStatus } from '../components/SaveStatus'
import { Sheet } from '../components/Sheet'
import { ROOMS } from '../constants/defaultFurniture'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useSettings, useStore } from '../hooks/useStore'
import { formatDate } from '../lib/dates'
import { furnitureTotals, won } from '../lib/money'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import { FURNITURE_STATUS, type Furniture as Row } from '../types'

const NO_ROOM = '공간 미정'
const roomOptions = ROOMS.map((r) => ({ value: r, label: r }))
const statusOptions = FURNITURE_STATUS.map((s) => ({ value: s, label: s }))

const blank: Row = {
  id: '', name: '', room: null, estimate: null, actual: null, status: '보는 중', width_cm: null, depth_cm: null,
  height_cm: null, shop: null, delivery_date: null, memo: null, sort_order: 100, created_at: '',
}

/** https://로 시작하는 값만 누를 수 있는 링크로 보여준다 */
const isLink = (shop: string | null) => Boolean(shop && /^https:\/\//.test(shop.trim()))

const shown = (f: Row) => (f.status === '구매 완료' ? (f.actual ?? f.estimate) : f.estimate)

const size = (f: Row) =>
  f.width_cm === null && f.depth_cm === null && f.height_cm === null
    ? null
    : `${f.width_cm ?? '–'}×${f.depth_cm ?? '–'}×${f.height_cm ?? '–'}cm`

const FurnitureSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const store = useStore()
  const { row, set, exists, missing, state, retry } = useAutoSave('furniture', id, blank, ['name'])
  const remove = async () => {
    onClose()
    toast('가구를 지웠어요', () => store.create('furniture', row, true))
    if (!(await store.remove('furniture', id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }
  return (
    <Sheet title={exists ? '가구 수정' : '가구 추가'} side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <label className="field">
        <span className="field-label">이름</span>
        <input type="text" placeholder="소파" value={row.name} onChange={(e) => set({ name: e.target.value })} />
        {(missing || !exists) && <span className="note">이름을 적으면 저장돼요</span>}
      </label>
      <div className="field">
        <p className="field-label">상태</p>
        <ChoiceButtons label="상태" required options={statusOptions} value={row.status} onChange={(s) => s && set({ status: s as Row['status'] }, true)} />
      </div>
      <div className="field">
        <p className="field-label">공간</p>
        <ChoiceButtons label="공간" options={roomOptions} value={row.room} onChange={(room) => set({ room }, true)} />
      </div>
      <div className="field">
        <p className="field-label">예상 금액 / 실제 금액</p>
        <div className="field-pair">
          <NumberInput label="예상 금액" unit="원" value={row.estimate} onChange={(estimate) => set({ estimate })} />
          <NumberInput label="실제 금액" unit="원" value={row.actual} onChange={(actual) => set({ actual })} />
        </div>
        {row.status === '구매 완료' && row.actual === null && <span className="note">실제 금액이 비어 있으면 예상 금액으로 더해요</span>}
      </div>
      <div className="field">
        <p className="field-label">크기 (가로 × 깊이 × 높이)</p>
        <div className="field-triple">
          <NumberInput label="가로" unit="cm" value={row.width_cm} onChange={(width_cm) => set({ width_cm })} />
          <NumberInput label="깊이" unit="cm" value={row.depth_cm} onChange={(depth_cm) => set({ depth_cm })} />
          <NumberInput label="높이" unit="cm" value={row.height_cm} onChange={(height_cm) => set({ height_cm })} />
        </div>
      </div>
      <label className="field">
        <span className="field-label">매장 또는 링크</span>
        <input type="text" inputMode="url" autoComplete="off" value={row.shop ?? ''} onChange={(e) => set({ shop: e.target.value || null })} />
        {isLink(row.shop) && (
          <a className="note link-note" href={row.shop!.trim()} target="_blank" rel="noreferrer noopener">
            링크 열기
          </a>
        )}
      </label>
      <div className="field">
        <p className="field-label">배송일</p>
        <DateInput label="배송일" value={row.delivery_date} onChange={(delivery_date) => set({ delivery_date })} />
      </div>
      <label className="field">
        <span className="field-label">메모</span>
        <textarea rows={3} value={row.memo ?? ''} onChange={(e) => set({ memo: e.target.value || null })} />
      </label>
      {exists && (
        <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
          가구 삭제
        </button>
      )}
    </Sheet>
  )
}

const BudgetSheet = ({ onClose }: { onClose: () => void }) => {
  const store = useStore()
  const { furniture_budget } = useSettings()
  return (
    <Sheet title="가구 예산" onClose={onClose}>
      <NumberInput
        label="가구 예산"
        unit="원"
        placeholder="6,000,000"
        value={furniture_budget}
        onChange={(v) => store.edit('settings', 'me', { furniture_budget: v })}
      />
      <p className="note">가전은 이 예산에 넣지 않고 비용 탭에 따로 적어요.</p>
      <button type="button" className="button is-primary" onClick={onClose}>
        확인
      </button>
    </Sheet>
  )
}

/** 이름과 대충 금액만 적고 Enter. 나머지는 가구를 눌러 채운다 */
const QuickAdd = ({ nextOrder }: { nextOrder: number }) => {
  const store = useStore()
  const [name, setName] = useState('')
  const [estimate, setEstimate] = useState<number | null>(null)
  const [key, setKey] = useState(0)
  return (
    <form
      className="quick-add panel"
      onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim()) return
        store.create(
          'furniture',
          { ...blank, id: uuid(), name: name.trim(), estimate, sort_order: nextOrder, created_at: new Date().toISOString() },
          true,
        )
        setName('')
        setEstimate(null)
        setKey((k) => k + 1)
      }}
    >
      <h2>빠른 추가</h2>
      <div className="quick-add-row">
        <input
          type="text"
          enterKeyHint="done"
          autoComplete="off"
          aria-label="가구 이름"
          placeholder="가구 이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <NumberInput key={key} label="대충 금액" unit="원" placeholder="금액" value={estimate} onChange={setEstimate} />
        <button type="submit" className="button">
          추가
        </button>
      </div>
    </form>
  )
}

/** 물건 탭의 가구 보기. 예산 카드, 공간별 가구, 빠른 추가 */
export const FurnitureView = () => {
  const { furniture } = useData()
  const { furniture_budget: budget } = useSettings()
  const [openId, setOpenId] = useState<string | null>(null)
  const [editBudget, setEditBudget] = useState(false)
  const total = furnitureTotals(furniture, budget)
  const over = total.remaining !== null && total.remaining < 0
  const sorted = [...furniture].sort(
    (a, b) => a.sort_order - b.sort_order || Date.parse(a.created_at) - Date.parse(b.created_at),
  )
  const groups = [...ROOMS, NO_ROOM]
    .map((room) => ({ room, rows: sorted.filter((f) => (f.room ?? NO_ROOM) === room || (room === NO_ROOM && f.room && !ROOMS.includes(f.room))) }))
    .filter((g) => g.rows.length)

  return (
    <>
        <section className="totals budget">
          {budget === null ? (
            <>
              <dl>
                <div className="is-main">
                  <dt>가구 합계</dt>
                  <dd>{won(total.total)}원</dd>
                </div>
              </dl>
              <button type="button" className="button" onClick={() => setEditBudget(true)}>
                예산 정하기
              </button>
            </>
          ) : (
            <dl>
              <div className="is-main">
                <dt>남은 예산</dt>
                <dd className={over ? 'is-over' : undefined}>
                  {over ? `${won(-total.remaining!)}원 초과` : `${won(total.remaining!)}원`}
                </dd>
              </div>
              <div>
                <dt>가구 예산</dt>
                <dd>
                  <button type="button" className="inline-edit" onClick={() => setEditBudget(true)}>
                    {won(budget)}원 <Icon name="edit" />
                  </button>
                </dd>
              </div>
              <div>
                <dt>가구 합계</dt>
                <dd>{won(total.total)}원</dd>
              </div>
              <span className="bar" aria-hidden="true">
                <i className={over ? 'is-over' : undefined} style={{ width: `${budget ? Math.min(100, (total.total / budget) * 100) : 100}%` }} />
              </span>
            </dl>
          )}
        </section>

        {groups.map(({ room, rows }) => (
          <section key={room} className="panel">
            <div className="section-head">
              <h2>{room}</h2>
              <span className="count">{won(rows.reduce((n, f) => n + (shown(f) ?? 0), 0))}원</span>
            </div>
            <ul className="rows">
              {rows.map((f) => {
                const amount = shown(f)
                const sub = [size(f), f.delivery_date && `배송 ${formatDate(f.delivery_date)}`, f.memo].filter(Boolean).join(' · ')
                return (
                  <li key={f.id} className={f.status === '구매 완료' ? 'row is-bought' : 'row'}>
                    <button type="button" className="row-body is-cost" onClick={() => setOpenId(f.id)}>
                      <span>
                        <span className="row-title">
                          {f.name}
                          <span className={`status is-${FURNITURE_STATUS.indexOf(f.status)}`}>{f.status}</span>
                        </span>
                        {sub && <span className="row-sub">{sub}</span>}
                      </span>
                      <b className={amount === null ? 'is-empty' : undefined}>{amount === null ? '금액 적기' : won(amount)}</b>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        {!furniture.length && <p className="panel empty">가구 이름과 대충 금액만 적어도 합계와 남은 예산이 바로 보여요.</p>}
        <QuickAdd nextOrder={Math.max(0, ...furniture.map((f) => f.sort_order)) + 1} />
      {openId && <FurnitureSheet key={openId} id={openId} onClose={() => setOpenId(null)} />}
      {editBudget && <BudgetSheet onClose={() => setEditBudget(false)} />}
    </>
  )
}
