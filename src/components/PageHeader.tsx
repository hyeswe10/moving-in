import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'

interface Props {
  title: string
  /** 뒤로 가기 버튼을 두고, 들어온 기록이 없으면 이 주소로 간다 */
  back?: string
  children?: ReactNode
}

export const PageHeader = ({ title, back, children }: Props) => {
  const navigate = useNavigate()
  const { key } = useLocation()
  return (
    <header className="page-header">
      {back && (
        <button
          type="button"
          className="icon-button"
          aria-label="뒤로"
          onClick={() => (key === 'default' ? navigate(back, { replace: true }) : navigate(-1))}
        >
          <Icon name="back" />
        </button>
      )}
      <h1>{title}</h1>
      <div className="page-header-side">{children}</div>
    </header>
  )
}
