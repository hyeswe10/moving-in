import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HouseCard } from '../components/HouseCard'
import { DateInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { ScheduleRow } from '../components/ScheduleRow'
import { Sheet } from '../components/Sheet'
import { useAddHouse } from '../hooks/useHouses'
import { useData, useMoveDate, useStore } from '../hooks/useStore'
import { daysBetween, formatDate, groupSchedules, today } from '../lib/dates'
import { supabase } from '../lib/supabase'

const dday = (moveDate: string) => {
  const left = daysBetween(today(), moveDate)
  if (left > 0) return { label: '이사까지', days: `${left}일` }
  return left === 0 ? { label: '드디어', days: '오늘 이사' } : { label: '이사한 지', days: `${-left}일` }
}

export const Home = () => {
  const store = useStore()
  const { schedules, papers, items, furniture, houses } = useData()
  const moveDate = useMoveDate()
  const addHouse = useAddHouse()
  const [editing, setEditing] = useState(false)
  const { late, todo } = groupSchedules(schedules, moveDate, today())
  const next = [...late, ...todo].slice(0, 3)
  const recent = [...houses].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)).slice(0, 2)

  const signOut = async () => {
    const saved = await store.flushAll()
    if (!saved && !confirm('아직 저장하지 못한 내용이 있어요. 그래도 로그아웃할까요?')) return
    await supabase?.auth.signOut({ scope: 'local' })
  }

  const progress = [
    { to: '/schedule', icon: 'calendar', label: '일정', done: schedules.filter((s) => s.done_date).length, total: schedules.length },
    { to: '/papers', icon: 'paper', label: '계약·서류', done: papers.filter((p) => p.is_done).length, total: papers.length },
    {
      to: '/items', icon: 'box', label: '물건·가구',
      done: items.filter((i) => i.is_done).length + furniture.filter((f) => f.status === '구매 완료').length,
      total: items.length + furniture.length,
    },
  ] as const
  const total = progress.reduce((n, p) => n + p.total, 0)
  const done = progress.reduce((n, p) => n + p.done, 0)
  const count = moveDate && dday(moveDate)

  return (
    <>
      <PageHeader title="이사 노트" />
      <div className="page home-grid">
        <section className="dday">
          {count ? (
            <>
              <p className="dday-label">{count.label}</p>
              <p className="dday-days">{count.days}</p>
              <button type="button" className="dday-date" onClick={() => setEditing(true)}>
                {formatDate(moveDate)} <span>바꾸기</span>
              </button>
            </>
          ) : (
            <>
              <p className="dday-label">이사 날짜를 정하면 할 일의 마감일이 자동으로 정해져요</p>
              <button type="button" className="button" onClick={() => setEditing(true)}>
                이사 날짜 정하기
              </button>
            </>
          )}
          <p className="dday-total">
            할 일 {total}개 중 <b>{done}개</b> 끝냈어요
          </p>
          <span className="bar" aria-hidden="true">
            <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </span>
        </section>
        <section className="panel">
          <div className="section-head">
            <h2>다음 할 일</h2>
            <Link to="/schedule" className="text-button">
              전체 일정
            </Link>
          </div>
          {next.length ? (
            <ul className="rows">
              {next.map((v) => (
                <ScheduleRow key={v.item.id} view={v} />
              ))}
            </ul>
          ) : (
            <p className="empty">남은 일정이 없어요</p>
          )}
        </section>
        <section className="panel">
          <h2>진행률</h2>
          {progress.map((p) => (
            <ProgressBar key={p.to} {...p} />
          ))}
        </section>
        <section>
          <div className="section-head">
            <h2>최근 본 집</h2>
            {recent.length > 0 && (
              <Link to="/houses" className="text-button">
                전체 집
              </Link>
            )}
          </div>
          {recent.length ? (
            <div className="house-list">
              {recent.map((h) => (
                <HouseCard key={h.id} house={h} />
              ))}
            </div>
          ) : (
            <div className="panel empty">
              <p>아직 기록한 집이 없어요. 아파트명만 적어도 저장돼요.</p>
              <button type="button" className="button is-primary" onClick={addHouse}>
                + 추가하기
              </button>
            </div>
          )}
        </section>
        {supabase && (
          <button type="button" className="text-button sign-out" onClick={() => void signOut()}>
            로그아웃
          </button>
        )}
      </div>

      {editing && (
        <Sheet title="이사 날짜" onClose={() => setEditing(false)}>
          <DateInput label="이사 날짜" value={moveDate} onChange={(move_date) => store.edit('settings', 'me', { move_date })} />
          <p className="note">일정 마감일을 다시 계산해요. 직접 고친 마감일과 완료 날짜는 그대로 둬요.</p>
          <button type="button" className="button is-primary" onClick={() => setEditing(false)}>
            확인
          </button>
        </Sheet>
      )}
    </>
  )
}
