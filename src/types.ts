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
  is_done: boolean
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
}

export interface RowMap {
  houses: House
  photos: Photo
  papers: Paper
  items: Item
  costs: Cost
  schedules: Schedule
  settings: Settings
}
export type Table = keyof RowMap
export type Data = { [T in Table]: RowMap[T][] }
export const TABLES: Table[] = ['houses', 'photos', 'papers', 'items', 'costs', 'schedules', 'settings']
