import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HouseCard } from '../components/HouseCard'
import { NumberInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { useAddHouse, useHouses } from '../hooks/useHouses'
import { useSettings, useStore } from '../hooks/useStore'
import { checkConditions, type Conditions } from '../lib/conditions'
import { formatManwon } from '../lib/money'

const MAX = 3

const summary = (c: Conditions) => {
  const deposit = c.max_deposit !== null && `보증금 ${formatManwon(c.max_deposit)} 이하`
  const size =
    c.min_pyeong !== null && c.max_pyeong !== null
      ? `${c.min_pyeong}~${c.max_pyeong}평`
      : c.min_pyeong !== null
        ? `${c.min_pyeong}평 이상`
        : c.max_pyeong !== null && `${c.max_pyeong}평 이하`
  return [deposit, size].filter(Boolean).join(' · ') || '조건 없음'
}

const ConditionSheet = ({ onClose }: { onClose: () => void }) => {
  const store = useStore()
  const c = useSettings()
  const set = (patch: Partial<Conditions>) => store.edit('settings', 'me', patch)
  return (
    <Sheet title="우리 조건" onClose={onClose}>
      <div className="field">
        <p className="field-label">보증금 최대</p>
        <NumberInput label="보증금 최대" unit="만 원" placeholder="30,000" value={c.max_deposit} onChange={(max_deposit) => set({ max_deposit })} />
        {c.max_deposit !== null && <span className="note">{formatManwon(c.max_deposit)} 이하</span>}
      </div>
      <div className="field">
        <p className="field-label">평수 (최소 / 최대)</p>
        <div className="field-pair">
          <NumberInput label="최소 평수" decimal unit="평" placeholder="21" value={c.min_pyeong} onChange={(min_pyeong) => set({ min_pyeong })} />
          <NumberInput label="최대 평수" decimal unit="평" placeholder="32" value={c.max_pyeong} onChange={(max_pyeong) => set({ max_pyeong })} />
        </div>
        <span className="note">비워 둔 조건은 보지 않아요. 보증금이나 평수를 안 적은 집은 표시하지 않아요.</span>
      </div>
      <button type="button" className="button is-primary" onClick={onClose}>
        확인
      </button>
    </Sheet>
  )
}

export const HouseList = () => {
  const houses = useHouses()
  const addHouse = useAddHouse()
  const navigate = useNavigate()
  const conditions = useSettings()
  const [picked, setPicked] = useState<string[] | null>(null)
  const [onlyFit, setOnlyFit] = useState(false)
  const [editing, setEditing] = useState(false)
  const fits = (h: (typeof houses)[number]) => checkConditions(h, conditions)?.length === 0
  const shown = onlyFit ? houses.filter(fits) : houses

  return (
    <>
      <PageHeader title="집 보기">
        {(houses.length > 1 || picked) && (
          <button type="button" className="text-button" onClick={() => setPicked(picked ? null : [])}>
            {picked ? '취소' : '비교'}
          </button>
        )}
      </PageHeader>
      <div className="page">
        <div className="conditions">
          <button type="button" className="conditions-summary" onClick={() => setEditing(true)}>
            <span className="conditions-label">우리 조건</span>
            <span className="conditions-value">{summary(conditions)}</span>
            <span className="conditions-edit">바꾸기</span>
          </button>
          {houses.length > 0 && (
            <button type="button" className="chip" aria-pressed={onlyFit} onClick={() => setOnlyFit(!onlyFit)}>
              {onlyFit ? '✓ ' : ''}조건에 맞는 집만 {houses.filter(fits).length}
            </button>
          )}
        </div>
        {picked && <p className="lead">비교할 집을 2~3곳 골라 주세요</p>}
        {shown.length ? (
          <div className="house-list">
            {shown.map((h) => (
              <HouseCard
                key={h.id}
                house={h}
                picking={
                  picked
                    ? {
                        picked: picked.includes(h.id),
                        disabled: picked.length >= MAX && !picked.includes(h.id),
                        toggle: () =>
                          setPicked(picked.includes(h.id) ? picked.filter((id) => id !== h.id) : [...picked, h.id]),
                      }
                    : undefined
                }
              />
            ))}
          </div>
        ) : houses.length ? (
          <p className="panel empty">조건에 맞는 집이 아직 없어요. 조건을 바꾸거나 전체를 보세요.</p>
        ) : (
          <p className="panel empty">집을 보러 가면 여기에 기록하세요. 아파트명만 적어도 저장돼요.</p>
        )}
        <div className="sticky-action">
          {picked ? (
            <button
              type="button"
              className="button is-primary"
              disabled={picked.length < 2}
              onClick={() => navigate(`/compare?ids=${picked.join(',')}`)}
            >
              {picked.length < 2 ? '2곳 이상 고르기' : `${picked.length}곳 비교하기`}
            </button>
          ) : (
            <button type="button" className="button is-primary" onClick={addHouse}>
              + 추가하기
            </button>
          )}
        </div>
      </div>
      {editing && <ConditionSheet onClose={() => setEditing(false)} />}
    </>
  )
}
