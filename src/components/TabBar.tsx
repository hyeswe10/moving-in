import { NavLink } from 'react-router-dom'
import { Icon } from './Icon'

const tabs = [
  { to: '/', label: '홈', icon: 'home' },
  { to: '/houses', label: '집 보기', icon: 'house' },
  { to: '/papers', label: '계약', icon: 'paper' },
  { to: '/items', label: '물건', icon: 'box' },
  { to: '/costs', label: '비용', icon: 'coin' },
] as const

export const TabBar = () => (
  <nav className="tabbar" aria-label="주요 화면">
    {tabs.map((t) => (
      <NavLink key={t.to} to={t.to} end={t.to === '/'}>
        <Icon name={t.icon} />
        {t.label}
      </NavLink>
    ))}
  </nav>
)
