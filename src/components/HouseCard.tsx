import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePhotoUrls } from '../hooks/usePhotoUrls'
import { useData, useSettings } from '../hooks/useStore'
import { checkConditions, overLoanArea } from '../lib/conditions'
import { won } from '../lib/money'
import type { House } from '../types'
import { Icon } from './Icon'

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
  const photos = useData()
    .photos.filter((p) => p.house_id === h.id)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  const cover = photos[0]?.path
  const urls = usePhotoUrls(cover ? [cover] : [])
  const checks = Object.values(h.checks)
  const count = (v: string) => checks.filter((c) => c === v).length
  const floor = h.floor === null && h.total_floor === null ? null : `${h.floor ?? '–'}/${h.total_floor ?? '–'}층`
  const place = [h.dong && `${h.dong}동`, h.ho && `${h.ho}호`].filter(Boolean).join(' ')
  const size = line([h.pyeong !== null && `${h.pyeong}평`, h.exclusive_area != null && `전용 ${h.exclusive_area}㎡`, h.rooms !== null && `방 ${h.rooms}`])
  const reasons = checkConditions(h, useSettings())

  const body: ReactNode = (
    <>
      <span className="cover">
        {cover && urls[cover] ? <img src={urls[cover]} alt="" /> : <Icon name="house" />}
      </span>
      <div className="house-card-text">
        <h3>{h.apt_name}</h3>
        {h.deposit !== null && <p className="price">전세 {deposit(h.deposit)}</p>}
        <p>{line([place, floor]) || '동·호수를 아직 안 적었어요'}</p>
        {size && <p>{size}</p>}
        {(reasons || overLoanArea(h)) && (
          <p className="fit">
            {reasons &&
              (reasons.length ? (
                reasons.map((r) => (
                  <span key={r} className="fit-tag is-off">
                    {r}
                  </span>
                ))
              ) : (
                <span className="fit-tag is-on">✓ 조건에 맞음</span>
              ))}
            {overLoanArea(h) && <span className="fit-tag is-off">버팀목 면적 기준 초과</span>}
          </p>
        )}
        <p className="badges">
          <span className={count('good') ? 'badge is-good' : 'badge'}>좋음 {count('good')}</span>
          <span className={count('bad') ? 'badge is-bad' : 'badge'}>나쁨 {count('bad')}</span>
          <span className="badge">사진 {photos.length}</span>
        </p>
      </div>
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
      {body}
      <input
        type="checkbox"
        checked={picking.picked}
        disabled={picking.disabled}
        onChange={picking.toggle}
        aria-label={`${h.apt_name} 비교에 넣기`}
      />
    </label>
  )
}
