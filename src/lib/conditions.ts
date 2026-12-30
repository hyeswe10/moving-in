import type { House, Settings } from '../types'
import { formatManwon } from './money'

export type Conditions = Pick<Settings, 'max_deposit' | 'min_pyeong' | 'max_pyeong'>

/** 버팀목 대출의 전용면적 기준(㎡) */
export const LOAN_AREA_LIMIT = 85

const pyeong = (n: number) => `${Math.round(n * 10) / 10}평`

/**
 * 집이 우리 조건에 맞는지. 보증금이나 평수가 비어 있으면 null(표시하지 않음).
 * 맞으면 빈 배열, 아니면 '보증금 2,000만 원 초과', '3평 작음' 같은 이유.
 */
export const checkConditions = (h: Pick<House, 'deposit' | 'pyeong'>, c: Conditions): string[] | null => {
  if (h.deposit === null || h.pyeong === null) return null
  const reasons: string[] = []
  if (c.max_deposit !== null && h.deposit > c.max_deposit) reasons.push(`보증금 ${formatManwon(h.deposit - c.max_deposit)} 초과`)
  if (c.min_pyeong !== null && h.pyeong < c.min_pyeong) reasons.push(`${pyeong(c.min_pyeong - h.pyeong)} 작음`)
  if (c.max_pyeong !== null && h.pyeong > c.max_pyeong) reasons.push(`${pyeong(h.pyeong - c.max_pyeong)} 큼`)
  return reasons
}

export const overLoanArea = (h: Pick<House, 'exclusive_area'>) =>
  h.exclusive_area !== null && h.exclusive_area > LOAN_AREA_LIMIT
