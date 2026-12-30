import type { Paper, Schedule } from '../types'

export const toDateText = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** toISOString()은 한국 시간 오전 9시 전에 하루 전 날짜가 나오므로 쓰지 않는다 */
export const today = () => toDateText(new Date())

export const getDueDate = (item: Pick<Schedule, 'due_date' | 'days_before'>, moveDate: string | null) => {
  if (item.due_date) return item.due_date
  if (!moveDate || item.days_before == null) return null
  const [year, month, day] = moveDate.split('-').map(Number)
  return toDateText(new Date(year, month - 1, day - item.days_before))
}

const utc = (text: string) => {
  const [y, m, d] = text.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

/** from에서 to까지 며칠인지. to가 과거면 음수 */
export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / 86400000)

const weekday = (text: string) => '일월화수목금토'[new Date(utc(text)).getUTCDay()]

export const formatDate = (text: string) => {
  const [y, m, d] = text.split('-').map(Number)
  return `${y}.${m}.${d} (${weekday(text)})`
}

/** 1/14 처럼 짧게 */
export const formatShortDate = (text: string) => {
  const [, m, d] = text.split('-').map(Number)
  return `${m}/${d}`
}

const formatMonthDay = (text: string) => {
  const [, m, d] = text.split('-').map(Number)
  return `${m}월 ${d}일`
}

export interface ScheduleView {
  item: Schedule
  due: string | null
  state: 'late' | 'todo' | 'done'
  text: string
}

export const viewSchedule = (item: Schedule, moveDate: string | null, now: string): ScheduleView => {
  const due = getDueDate(item, moveDate)
  if (item.done_date) {
    const late = due ? daysBetween(due, item.done_date) : 0
    const text = `${formatMonthDay(item.done_date)} 완료${late > 0 ? ` · ${late}일 늦게 완료` : ''}`
    return { item, due, state: 'done', text }
  }
  if (!due) return { item, due, state: 'todo', text: '마감일 없음' }
  const left = daysBetween(now, due)
  const when = left > 0 ? `${left}일 남음` : left === 0 ? '오늘' : `${-left}일 지남`
  return { item, due, state: left < 0 ? 'late' : 'todo', text: `${formatMonthDay(due)} (${weekday(due)}) · ${when}` }
}

const byDue = (a: ScheduleView, b: ScheduleView) =>
  (a.due ?? '9999').localeCompare(b.due ?? '9999') || a.item.sort_order - b.item.sort_order

/** 지난 일, 끝낸 일, 남은 일로 나누고 각각 마감일 순서로 놓는다 */
export const groupSchedules = (items: Schedule[], moveDate: string | null, now: string) => {
  const views = items.map((i) => viewSchedule(i, moveDate, now)).sort(byDue)
  return {
    late: views.filter((v) => v.state === 'late'),
    done: views.filter((v) => v.state === 'done'),
    todo: views.filter((v) => v.state === 'todo'),
  }
}

export interface PaperView {
  item: Paper
  due: string | null
  /** 끝내지 않았는데 마감일이 지났다 */
  late: boolean
  /** '1/14까지', '2/26 당일', '필요할 때' */
  when: string
}

export const viewPaper = (item: Paper, moveDate: string | null, now: string): PaperView => {
  const due = getDueDate(item, moveDate)
  if (!due) return { item, due, late: false, when: '필요할 때' }
  const sameAsMove = moveDate !== null && due === moveDate
  const late = !item.is_done && daysBetween(now, due) < 0
  return { item, due, late, when: `${formatShortDate(due)}${sameAsMove ? ' 당일' : '까지'}` }
}

/** 한 단계 안에서 날짜가 빠른 항목 먼저, 날짜가 없는 항목은 맨 뒤. 단계 제목에는 가장 늦은 날짜를 붙인다 */
export const viewStage = (items: Paper[], moveDate: string | null, now: string) => {
  const views = items
    .map((i) => viewPaper(i, moveDate, now))
    .sort(
      (a, b) =>
        (a.due ?? '9999').localeCompare(b.due ?? '9999') ||
        a.item.sort_order - b.item.sort_order ||
        Date.parse(a.item.created_at) - Date.parse(b.item.created_at),
    )
  const dated = views.filter((v) => v.due)
  const last = dated.length ? dated[dated.length - 1] : null
  return { views, until: last ? last.when : null, late: views.filter((v) => v.late).length }
}
