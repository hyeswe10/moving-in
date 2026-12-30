import type { CheckValue } from '../types'

export const CHECK_OPTIONS: { value: CheckValue; label: string }[] = [
  { value: 'good', label: '좋음' },
  { value: 'ok', label: '보통' },
  { value: 'bad', label: '나쁨' },
]

export const checkFields = [
  { group: '물', key: 'water_pressure', label: '수압', hint: '싱크대와 샤워기를 동시에 틀기' },
  { group: '물', key: 'hot_water', label: '온수', hint: '따뜻해지는 데 걸리는 시간 보기' },
  { group: '물', key: 'drain', label: '배수', hint: '물을 받았다가 한 번에 내리기' },
  { group: '물', key: 'drain_smell', label: '하수구 냄새', hint: '욕실, 싱크대, 세탁실에서 맡기' },
  { group: '상태', key: 'mold', label: '곰팡이', hint: '가구 뒤, 창틀, 벽 모서리' },
  { group: '상태', key: 'leak', label: '결로·누수 자국', hint: '천장, 창가, 베란다 벽' },
  { group: '상태', key: 'wall_floor', label: '벽지·바닥', hint: '들뜸, 찍힘, 얼룩' },
  { group: '상태', key: 'window', label: '창문·방충망', hint: '끝까지 여닫고 잠가 보기' },
  { group: '환경', key: 'sunlight', label: '채광', hint: '조명을 끄고 보기' },
  { group: '환경', key: 'noise', label: '층간·외부 소음', hint: '창문을 닫고 1분 듣기' },
  { group: '환경', key: 'ventilation', label: '환기', hint: '맞바람이 통하는 구조인지' },
  { group: '환경', key: 'signal', label: '휴대폰 신호', hint: '방과 화장실에서 확인' },
  { group: '안전', key: 'door_lock', label: '현관 잠금장치', hint: '도어록, 보조 잠금' },
  { group: '안전', key: 'cctv', label: 'CCTV', hint: '공동현관, 엘리베이터, 주차장' },
  { group: '안전', key: 'night_road', label: '밤길', hint: '역에서 집까지 가로등' },
]

export const checkGroups = ['물', '상태', '환경', '안전']
