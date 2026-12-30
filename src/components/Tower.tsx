import type { House } from '../types'

const WIDTH = 52
const HEIGHT = 112
const HEAD = 22

/** 집이 있는 건물. 높이는 전체 층, 불 켜진 줄은 해당 층이다 */
export const Tower = ({ house }: { house: House }) => {
  const { floor, dong } = house
  const total = house.total_floor && house.total_floor > 0 ? house.total_floor : null
  const body = total ? 26 + (Math.min(total, 40) / 40) * (HEIGHT - HEAD - 26) : 48
  const top = HEIGHT - body - HEAD
  const step = total ? body / total : 0
  const lit = total && floor && floor > 0 && floor <= total ? HEIGHT - step * floor : null
  const litHeight = Math.max(step, 4)
  const lines = total ? Math.min(total, 40) : 0
  return (
    <svg className="tower" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} aria-hidden="true">
      <rect className="tower-wall" x="4" y={top} width={WIDTH - 8} height={body + HEAD} />
      <rect className="tower-head" x="4" y={top} width={WIDTH - 8} height={HEAD} />
      {dong && (
        <text x={WIDTH / 2} y={top + 16} textAnchor="middle" className="tower-dong">
          {dong.slice(0, 4)}
        </text>
      )}
      {Array.from({ length: lines }, (_, i) => (
        <line key={i} className="tower-line" x1="9" x2={WIDTH - 9} y1={HEIGHT - (body / lines) * (i + 0.5)} y2={HEIGHT - (body / lines) * (i + 0.5)} />
      ))}
      {lit !== null && (
        <rect className="tower-lit" x="0" width={WIDTH} y={Math.min(lit + step / 2 - litHeight / 2, HEIGHT - litHeight)} height={litHeight} />
      )}
    </svg>
  )
}
