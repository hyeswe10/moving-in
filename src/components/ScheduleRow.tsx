import { useStore } from '../hooks/useStore'
import { today, type ScheduleView } from '../lib/dates'
import { toast } from '../lib/toast'

/** 체크하면 오늘을 완료 날짜로 저장하고, 풀면 지운다. 둘 다 5초 동안 되돌릴 수 있다 */
export const ScheduleRow = ({ view, onOpen }: { view: ScheduleView; onOpen?: () => void }) => {
  const store = useStore()
  const { item, state, text } = view
  const toggle = () => {
    const before = item.done_date
    store.edit('schedules', item.id, { done_date: before ? null : today() }, true)
    toast(before ? '완료 날짜를 지웠어요' : '오늘 완료로 저장했어요', () =>
      store.edit('schedules', item.id, { done_date: before }, true),
    )
  }
  const body = (
    <>
      <span className="row-title">{item.title}</span>
      <span className="row-sub">{text}</span>
    </>
  )
  return (
    <li className={`row is-${state}`}>
      <label className="row-check">
        <input type="checkbox" checked={state === 'done'} onChange={toggle} aria-label={`${item.title} 완료`} />
      </label>
      {onOpen ? (
        <button type="button" className="row-body" onClick={onOpen}>
          {body}
        </button>
      ) : (
        <div className="row-body">{body}</div>
      )}
    </li>
  )
}
