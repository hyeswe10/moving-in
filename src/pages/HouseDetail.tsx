import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CheckRow } from '../components/CheckRow'
import { FieldGrid } from '../components/FieldGrid'
import { FoldSection } from '../components/FoldSection'
import { PageHeader } from '../components/PageHeader'
import { PhotoGrid } from '../components/PhotoGrid'
import { SaveStatus } from '../components/SaveStatus'
import { Confirm } from '../components/Sheet'
import { checkFields, checkGroups } from '../constants/checkFields'
import { blankHouse, foldedGroups, houseFields, openGroups } from '../constants/houseFields'
import { useAutoSave } from '../hooks/useAutoSave'
import { deleteHouse } from '../hooks/useHouses'
import { useStore } from '../hooks/useStore'
import { toast } from '../lib/toast'
import type { House } from '../types'

const inGroup = (group: string) => houseFields.filter((f) => f.group === group)

const Detail = ({ id, isNew }: { id: string; isNew: boolean }) => {
  const store = useStore()
  const navigate = useNavigate()
  const { row: house, set, exists, missing, state, retry } = useAutoSave('houses', id, blankHouse, ['apt_name'])
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (!exists && !isNew)
    return (
      <>
        <PageHeader title="집 정보" back="/houses" />
        <div className="page empty">
          <p>이 집을 찾을 수 없어요. 지워졌거나 주소가 달라요.</p>
          <Link className="button" to="/houses">
            집 목록 보기
          </Link>
        </div>
      </>
    )

  const setCheck = (key: string, value: House['checks'][string] | null) => {
    const { [key]: _old, ...rest } = house.checks
    set({ checks: value ? { ...rest, [key]: value } : rest })
  }

  const remove = async () => {
    setConfirming(false)
    setDeleting(true)
    if (await deleteHouse(store, id)) {
      navigate('/houses', { replace: true })
      toast(`${house.apt_name}을(를) 지웠어요`)
    } else {
      setDeleting(false)
      toast('집을 지우지 못했어요. 인터넷을 확인해 주세요')
    }
  }

  return (
    <>
      <PageHeader title="집 정보" back="/houses">
        {exists && !missing ? (
          <SaveStatus state={state} retry={retry} />
        ) : (
          <span className="save-status">{missing ? '아파트명을 적어 주세요' : '아파트명을 적으면 저장돼요'}</span>
        )}
      </PageHeader>
      <div className="page detail">
        <div className="detail-info">
          {openGroups.map((g) => (
            <section key={g} className="panel">
              <h2>{g}</h2>
              <FieldGrid fields={inGroup(g)} house={house} set={set} />
            </section>
          ))}
          {foldedGroups.map((g) => {
            const filled = inGroup(g).filter((f) => f.show(house)).length
            return (
              <FoldSection key={g} title={g} side={`${filled}/${inGroup(g).length}`}>
                <FieldGrid fields={inGroup(g)} house={house} set={set} />
              </FoldSection>
            )
          })}
        </div>
        <div className="detail-checks">
          <section className="panel">
            <div className="section-head">
              <h2>현장 체크</h2>
              <span className="count">
                {checkFields.filter((c) => house.checks[c.key]).length}/{checkFields.length}
              </span>
            </div>
            {checkGroups.map((g) => (
              <div key={g} className="check-group">
                <h3>{g}</h3>
                {checkFields
                  .filter((c) => c.group === g)
                  .map((c) => (
                    <CheckRow
                      key={c.key}
                      label={c.label}
                      hint={c.hint}
                      value={house.checks[c.key] ?? null}
                      onChange={(v) => setCheck(c.key, v)}
                    />
                  ))}
              </div>
            ))}
          </section>
          <section className="panel">
            <h2>사진</h2>
            <PhotoGrid houseId={id} enabled={exists} />
          </section>
          <section className="panel">
            <h2>메모</h2>
            <textarea
              aria-label="메모"
              rows={5}
              placeholder="북쪽 방 외풍 있음"
              value={house.memo ?? ''}
              onChange={(e) => set({ memo: e.target.value || null })}
            />
          </section>
          {exists && (
            <button type="button" className="button is-danger-quiet" disabled={deleting} onClick={() => setConfirming(true)}>
              {deleting ? '지우는 중' : '이 집 삭제'}
            </button>
          )}
        </div>
      </div>
      {confirming && (
        <Confirm
          title="이 집을 삭제할까요?"
          text={`${house.apt_name}의 기록과 사진을 모두 지워요. 되돌릴 수 없어요.`}
          action="삭제"
          onConfirm={() => void remove()}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  )
}

export const HouseDetail = () => {
  const { id = '' } = useParams()
  const { state } = useLocation()
  return <Detail key={id} id={id} isNew={Boolean(state?.isNew)} />
}
