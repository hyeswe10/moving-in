export type CheckValue = 'good' | 'ok' | 'bad'

export interface House {
  id: string
  apt_name: string
  dong: string | null
  ho: string | null
  floor: number | null
  total_floor: number | null
  pyeong: number | null
  direction: string | null
  built_year: number | null
  deposit: number | null
  maintenance_fee: number | null
  rooms: number | null
  bathrooms: number | null
  aircons: number | null
  closets: number | null
  balcony: string | null
  stove: string | null
  heating: string | null
  washer_w: number | null
  washer_d: number | null
  fridge_w: number | null
  fridge_d: number | null
  move_in_date: string | null
  move_in_now: boolean
  loan_status: string | null
  guarantee_status: string | null
  parking: number | null
  commute_min: number | null
  station_name: string | null
  station_min: number | null
  /** 전용면적(㎡). 85를 넘으면 버팀목 면적 기준 초과 */
  exclusive_area: number | null
  memo: string | null
  checks: Record<string, CheckValue>
  created_at: string
  updated_at: string
}

export interface Photo {
  id: string
  house_id: string
  path: string
  label: string | null
  created_at: string
}

export interface Paper {
  id: string
  stage: number
  title: string
  hint: string | null
  /** 이사 며칠 전까지. 이사 뒤는 음수, 날짜가 없는 항목(필요할 때)은 null */
  days_before: number | null
  /** 마감일을 직접 고쳤을 때만 저장한다 */
  due_date: string | null
  is_done: boolean
  sort_order: number
  created_at: string
}

/** 계약하는 날 중개사에게 보낼 특약 문구 */
export interface Clause {
  id: string
  /** 처음 채운 문구를 '처음 문구로' 되돌릴 때 찾는 값. 직접 추가한 문구는 null */
  default_key: string | null
  is_required: boolean
  title: string
  body: string
  is_agreed: boolean
  sort_order: number
  created_at: string
}

export type ItemKind = 'buy' | 'take' | 'toss'

export interface Item {
  id: string
  kind: ItemKind
  name: string
  price: number | null
  memo: string | null
  is_done: boolean
  created_at: string
}

export const FURNITURE_STATUS = ['보는 중', '결정', '구매 완료'] as const
export type FurnitureStatus = (typeof FURNITURE_STATUS)[number]

export interface Furniture {
  id: string
  name: string
  room: string | null
  estimate: number | null
  actual: number | null
  status: FurnitureStatus
  width_cm: number | null
  depth_cm: number | null
  height_cm: number | null
  shop: string | null
  delivery_date: string | null
  memo: string | null
  sort_order: number
  created_at: string
}

export interface Cost {
  id: string
  category: string
  name: string
  estimate: number | null
  actual: number | null
  is_paid: boolean
  memo: string | null
  created_at: string
}

export interface Schedule {
  id: string
  title: string
  days_before: number | null
  due_date: string | null
  done_date: string | null
  memo: string | null
  sort_order: number
  created_at: string
}

/** 사용자당 한 줄이라 화면에서는 id를 'me'로 고정한다 */
export interface Settings {
  id: string
  move_date: string | null
  is_seeded: boolean
  /** 원 단위. 비어 있으면 예산 정하기 버튼을 보여준다 */
  furniture_budget: number | null
  /** 집 조건. 보증금은 deposit과 같은 만 원 단위, 비어 있으면 그 조건은 보지 않는다 */
  max_deposit: number | null
  min_pyeong: number | null
  max_pyeong: number | null
}

export interface RowMap {
  houses: House
  photos: Photo
  papers: Paper
  clauses: Clause
  items: Item
  furniture: Furniture
  costs: Cost
  schedules: Schedule
  settings: Settings
}
export type Table = keyof RowMap
export type Data = { [T in Table]: RowMap[T][] }
export const TABLES: Table[] = ['houses', 'photos', 'papers', 'clauses', 'items', 'furniture', 'costs', 'schedules', 'settings']
