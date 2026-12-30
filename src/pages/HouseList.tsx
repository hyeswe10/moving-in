import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HouseCard } from '../components/HouseCard'
import { PageHeader } from '../components/PageHeader'
import { useAddHouse, useHouses } from '../hooks/useHouses'

const MAX = 3

export const HouseList = () => {
  const houses = useHouses()
  const addHouse = useAddHouse()
  const navigate = useNavigate()
  const [picked, setPicked] = useState<string[] | null>(null)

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
        {picked && <p className="lead">비교할 집을 2~3곳 골라 주세요</p>}
        {houses.length ? (
          <div className="house-list">
            {houses.map((h) => (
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
    </>
  )
}
