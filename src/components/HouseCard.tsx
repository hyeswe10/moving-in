import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../hooks/useStore'
import { won } from '../lib/money'
import type { House } from '../types'
import { Tower } from './Tower'

interface Props {
  house: House
  /** 비교할 집을 고르는 중이면 링크 대신 체크로 동작한다 */
  picking?: { picked: boolean; disabled: boolean; toggle: () => void }
}

const deposit = (n: number) => {
  const eok = Math.floor(n / 10000)
  const rest = n % 10000
  return [eok && `${eok}억`, (rest || !eok) && won(rest)].filter(Boolean).join(' ')
}

const line = (parts: (string | null | false)[]) => parts.filter(Boolean).join(' · ')

export const HouseCard = ({ house: h, picking }: Props) => {
  const photos = useData().photos.filter((p) => p.house_id === h.id).length
  const checks = Object.values(h.checks)
  const count = (v: string) => checks.filter((c) => c === v).length
  const floor = h.floor === null && h.total_floor === null ? null : `${h.floor ?? '–'}/${h.total_floor ?? '–'}층`
  const place = [h.dong && `${h.dong}동`, h.ho && `${h.ho}호`].filter(Boolean).join(' ')

  const body: ReactNode = (
    <>
      <div className="house-card-text">
        <h3>{h.apt_name}</h3>
        <p>{line([place, floor]) || '동·호수를 아직 안 적었어요'}</p>
        <p>
          {line([
            h.deposit !== null && `전세 ${deposit(h.deposit)}`,
            h.pyeong !== null && `${h.pyeong}평`,
            h.rooms !== null && `방 ${h.rooms}`,
          ])}
        </p>
        <p className="house-card-counts">
          <span className="is-good">좋음 {count('good')}</span>
          <span className="is-bad">나쁨 {count('bad')}</span>
          <span>사진 {photos}</span>
        </p>
      </div>
      <Tower house={h} />
    </>
  )

  if (!picking)
    return (
      <Link className="house-card" to={`/houses/${h.id}`}>
        {body}
      </Link>
    )
  return (
    <label className={picking.picked ? 'house-card is-picked' : 'house-card'}>
      <input
        type="checkbox"
        checked={picking.picked}
        disabled={picking.disabled}
        onChange={picking.toggle}
        aria-label={`${h.apt_name} 비교에 넣기`}
      />
      {body}
    </label>
  )
}
