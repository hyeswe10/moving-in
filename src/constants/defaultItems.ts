import type { ItemKind } from '../types'

const buy = ['커튼·블라인드', '종량제 봉투', '멀티탭', '샤워기 필터', '휴지', '청소용품']
const take = ['계약서류', '귀중품', '충전기', '상비약', '며칠 입을 옷']

const list: { kind: ItemKind; name: string }[] = [
  ...buy.map((name) => ({ kind: 'buy' as const, name })),
  ...take.map((name) => ({ kind: 'take' as const, name })),
]

/** 물건은 만든 시각 순서로 보여주므로, 위에 적은 순서가 지켜지게 1밀리초씩 벌린다 */
export const getDefaultItems = () => {
  const now = Date.now()
  return list.map((item, i) => ({ ...item, created_at: new Date(now + i).toISOString() }))
}
