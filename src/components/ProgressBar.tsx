import { Link } from 'react-router-dom'

interface Props {
  to: string
  label: string
  done: number
  total: number
}

const MAX_WINDOWS = 72

/** 진행률을 건물로 그린다. 할 일 하나가 창문 하나이고, 끝내면 불이 켜진다 */
export const ProgressBar = ({ to, label, done, total }: Props) => {
  const windows = Math.min(total, MAX_WINDOWS)
  const lit = total > MAX_WINDOWS ? Math.floor((done / total) * MAX_WINDOWS) : done
  const columns = windows <= 24 ? 3 : 6
  return (
    <Link to={to} className="building" aria-label={`${label} ${total}개 중 ${done}개 완료`}>
      <span className={`building-wall has-${columns}`} aria-hidden="true">
        {Array.from({ length: windows }, (_, i) => (
          <i key={i} className={i < lit ? 'is-lit' : undefined} />
        ))}
      </span>
      <span className="building-label" aria-hidden="true">
        {label}
        <b>
          {done}/{total}
        </b>
      </span>
    </Link>
  )
}
