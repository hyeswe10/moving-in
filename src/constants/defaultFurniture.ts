/** 가구를 놓을 공간 */
export const ROOMS = ['침실', '거실', '주방', '작은방', '현관·기타']

/** 추가사항 3: 가구 예산 600만 원, 항목 합계 500만 원, 남는 100만 원은 여유분 */
export const defaultFurnitureBudget = 6000000

/** 살 때는 memo에 넣는다. 가전은 이 예산에 넣지 않고 비용 탭에 따로 적는다 */
export const defaultFurniture = [
  { name: '침대 프레임', room: '침실', estimate: 600000, memo: '입주 전' },
  { name: '매트리스', room: '침실', estimate: 1200000, memo: '입주 전' },
  { name: '옷장', room: '침실', estimate: 900000, memo: '입주 전. 붙박이장이 있으면 빼기' },
  { name: '화장대', room: '침실', estimate: 200000, memo: '살아 보고' },
  { name: '소파', room: '거실', estimate: 1000000, memo: '입주 전후' },
  { name: 'TV장', room: '거실', estimate: 200000, memo: '살아 보고' },
  { name: '식탁·의자', room: '주방', estimate: 500000, memo: '입주 전후' },
  { name: '책상', room: '작은방', estimate: 300000, memo: '살아 보고' },
  { name: '신발장', room: '현관·기타', estimate: null, memo: '붙박이인지 확인' },
  { name: '배송·설치비', room: '현관·기타', estimate: 100000, memo: '주문할 때' },
].map((f, i) => ({ ...f, sort_order: i + 1 }))

/** 집 조건 처음 값 (추가사항 2-3). 보증금은 만 원 단위 */
export const DEFAULT_CONDITIONS = { max_deposit: 30000, min_pyeong: 21, max_pyeong: 32 }
