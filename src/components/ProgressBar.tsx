import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

interface Props {
  to: string
  icon: IconName
  label: string
  done: number
  total: number
}

export const ProgressBar = ({ to, icon, label, done, total }: Props) => (
  <Link to={to} className="progress" aria-label={`${label} ${total}개 중 ${done}개 완료`}>
    <span className="icon-tile">
      <Icon name={icon} />
    </span>
    <span className="progress-body" aria-hidden="true">
      <span className="progress-label">
        {label}
        <b>
          {done}/{total}
        </b>
      </span>
      <span className="bar">
        <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </span>
    </span>
  </Link>
)
