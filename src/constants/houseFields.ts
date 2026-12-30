import type { House } from '../types'
import { formatDate } from '../lib/dates'
import { LOAN_AREA_LIMIT, overLoanArea } from '../lib/conditions'
import { formatManwon } from '../lib/money'

type Key = keyof House

/** 입력 칸 하나. 한 항목에 칸이 둘이면(층, 세탁기 자리 등) inputs에 둘을 넣는다 */
export type FieldInput =
  | { type: 'text'; key: Key; placeholder?: string }
  | { type: 'number'; key: Key; decimal?: boolean; unit?: string; placeholder?: string; max?: number }
  | { type: 'stepper'; key: Key }
  | { type: 'choice'; key: Key; options: string[] }
  | { type: 'date'; key: Key }
  | { type: 'check'; key: Key; text: string }

export interface HouseField {
  label: string
  group: string
  required?: boolean
  /** 입력 화면에서 옆 항목과 한 줄에 놓는다 */
  half?: boolean
  inputs: FieldInput[]
  /** 칸 아래 안내. warn이면 빨간색 */
  note?: (h: House) => { text: string; warn?: boolean } | null
  /** 비교 표에 보여줄 값. 비어 있으면 null */
  show: (h: House) => string | null
}

const unit = (v: number | null, suffix: string) => (v === null ? null : `${v.toLocaleString('ko-KR')}${suffix}`)
const pair = (a: string | null, b: string | null, sep: string) =>
  a === null && b === null ? null : `${a ?? '–'}${sep}${b ?? '–'}`
const size = (w: number | null, d: number | null) =>
  w === null && d === null ? null : `${w ?? '–'} × ${d ?? '–'} cm`

const STATUS = ['가능', '확인 중', '불가']

export const houseFields: HouseField[] = [
  {
    label: '아파트명', group: '기본 정보', required: true,
    inputs: [{ type: 'text', key: 'apt_name', placeholder: 'OO아파트' }],
    show: (h) => h.apt_name,
  },
  { label: '동', group: '기본 정보', half: true, inputs: [{ type: 'text', key: 'dong', placeholder: '104' }], show: (h) => h.dong },
  { label: '호수', group: '기본 정보', half: true, inputs: [{ type: 'text', key: 'ho', placeholder: '1807' }], show: (h) => h.ho },
  {
    label: '해당 층 / 전체 층', group: '기본 정보',
    inputs: [
      { type: 'number', key: 'floor', unit: '층', placeholder: '18', max: 200 },
      { type: 'number', key: 'total_floor', unit: '층', placeholder: '38', max: 200 },
    ],
    note: (h) =>
      h.floor !== null && h.total_floor !== null && h.floor > h.total_floor
        ? { text: '층수를 확인해 주세요', warn: true }
        : null,
    show: (h) => (h.floor === null && h.total_floor === null ? null : `${h.floor ?? '–'}/${h.total_floor ?? '–'}층`),
  },
  {
    label: '평수', group: '기본 정보', half: true,
    inputs: [{ type: 'number', key: 'pyeong', decimal: true, unit: '평', placeholder: '24' }],
    show: (h) => unit(h.pyeong, '평'),
  },
  {
    label: '전용면적', group: '기본 정보', half: true,
    inputs: [{ type: 'number', key: 'exclusive_area', decimal: true, unit: '㎡', placeholder: '84.9' }],
    note: (h) => (overLoanArea(h) ? { text: `버팀목 면적 기준(${LOAN_AREA_LIMIT}㎡) 초과`, warn: true } : null),
    show: (h) => unit(h.exclusive_area, '㎡'),
  },
  {
    label: '준공연도', group: '기본 정보', half: true,
    inputs: [{ type: 'number', key: 'built_year', unit: '년', placeholder: '2015', max: 9999 }],
    note: (h) =>
      h.built_year !== null && h.built_year < 1900 ? { text: '4자리로 적어 주세요', warn: true } : null,
    show: (h) => (h.built_year === null ? null : `${h.built_year}년`),
  },
  {
    label: '방향', group: '기본 정보',
    inputs: [{ type: 'choice', key: 'direction', options: ['남', '남동', '남서', '동', '서', '북'] }],
    show: (h) => h.direction,
  },
  {
    label: '보증금(전세가)', group: '가격', half: true,
    inputs: [{ type: 'number', key: 'deposit', unit: '만 원', placeholder: '15,000' }],
    note: (h) => (h.deposit === null ? null : { text: formatManwon(h.deposit) }),
    show: (h) => (h.deposit === null ? null : formatManwon(h.deposit)),
  },
  {
    label: '관리비(월)', group: '가격', half: true,
    inputs: [{ type: 'number', key: 'maintenance_fee', decimal: true, unit: '만 원', placeholder: '12.5' }],
    show: (h) => unit(h.maintenance_fee, '만 원'),
  },
  { label: '방', group: '개수', inputs: [{ type: 'stepper', key: 'rooms' }], show: (h) => unit(h.rooms, '개') },
  { label: '화장실', group: '개수', inputs: [{ type: 'stepper', key: 'bathrooms' }], show: (h) => unit(h.bathrooms, '개') },
  { label: '에어컨', group: '개수', inputs: [{ type: 'stepper', key: 'aircons' }], show: (h) => unit(h.aircons, '개') },
  { label: '장(수납장)', group: '개수', inputs: [{ type: 'stepper', key: 'closets' }], show: (h) => unit(h.closets, '개') },
  {
    label: '베란다 확장', group: '구조·옵션',
    inputs: [{ type: 'choice', key: 'balcony', options: ['확장 안 함', '일부 확장', '전체 확장', '베란다 없음'] }],
    show: (h) => h.balcony,
  },
  {
    label: '세탁기 자리 (가로 × 깊이)', group: '구조·옵션',
    inputs: [
      { type: 'number', key: 'washer_w', unit: 'cm', placeholder: '70' },
      { type: 'number', key: 'washer_d', unit: 'cm', placeholder: '80' },
    ],
    show: (h) => size(h.washer_w, h.washer_d),
  },
  {
    label: '냉장고 자리 (가로 × 깊이)', group: '구조·옵션',
    inputs: [
      { type: 'number', key: 'fridge_w', unit: 'cm', placeholder: '95' },
      { type: 'number', key: 'fridge_d', unit: 'cm', placeholder: '75' },
    ],
    show: (h) => size(h.fridge_w, h.fridge_d),
  },
  {
    label: '조리 기구', group: '구조·옵션',
    inputs: [{ type: 'choice', key: 'stove', options: ['가스레인지', '인덕션', '없음'] }],
    show: (h) => h.stove,
  },
  {
    label: '난방 방식', group: '구조·옵션',
    inputs: [{ type: 'choice', key: 'heating', options: ['개별', '중앙', '지역'] }],
    show: (h) => h.heating,
  },
  {
    label: '입주 가능일', group: '입주·대출',
    inputs: [
      { type: 'date', key: 'move_in_date' },
      { type: 'check', key: 'move_in_now', text: '바로 입주' },
    ],
    show: (h) => (h.move_in_now ? '바로 입주' : h.move_in_date && formatDate(h.move_in_date)),
  },
  { label: '전세대출', group: '입주·대출', inputs: [{ type: 'choice', key: 'loan_status', options: STATUS }], show: (h) => h.loan_status },
  { label: '보증보험', group: '입주·대출', inputs: [{ type: 'choice', key: 'guarantee_status', options: STATUS }], show: (h) => h.guarantee_status },
  {
    label: '주차', group: '생활', half: true,
    inputs: [{ type: 'number', key: 'parking', decimal: true, unit: '대/세대', placeholder: '1.2' }],
    show: (h) => unit(h.parking, '대'),
  },
  {
    label: '출퇴근 시간', group: '생활', half: true,
    inputs: [{ type: 'number', key: 'commute_min', unit: '분', placeholder: '45' }],
    show: (h) => unit(h.commute_min, '분'),
  },
  {
    label: '역·정류장 거리 (도보)', group: '생활',
    inputs: [
      { type: 'text', key: 'station_name', placeholder: 'OO역' },
      { type: 'number', key: 'station_min', unit: '분', placeholder: '8' },
    ],
    show: (h) => pair(h.station_name, unit(h.station_min, '분'), ' '),
  },
]

export const openGroups = ['기본 정보', '가격', '개수']
export const foldedGroups = ['구조·옵션', '입주·대출', '생활']

export const blankHouse: House = {
  id: '', apt_name: '', dong: null, ho: null, floor: null, total_floor: null, pyeong: null, direction: null,
  built_year: null, deposit: null, maintenance_fee: null, rooms: null, bathrooms: null, aircons: null, closets: null,
  balcony: null, stove: null, heating: null, washer_w: null, washer_d: null, fridge_w: null, fridge_d: null,
  move_in_date: null, move_in_now: false, loan_status: null, guarantee_status: null, parking: null, commute_min: null,
  station_name: null, station_min: null, exclusive_area: null, memo: null, checks: {}, created_at: '', updated_at: '',
}
