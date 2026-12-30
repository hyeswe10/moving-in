import { createContext, useContext, useSyncExternalStore } from 'react'
import type { Store } from '../lib/store'
import { DEFAULT_CONDITIONS } from '../constants/defaultFurniture'
import type { Data, Settings } from '../types'

export const StoreContext = createContext<Store | null>(null)

export const useStore = () => {
  const store = useContext(StoreContext)
  if (!store) throw new Error('StoreContext 밖에서 useStore를 썼습니다')
  return store
}

export const useSnapshot = () => {
  const store = useStore()
  return useSyncExternalStore(store.subscribe, store.get)
}

/** 불러오기가 끝난 화면에서만 쓴다 */
export const useData = (): Data => {
  const { data } = useSnapshot()
  if (!data) throw new Error('데이터를 불러오기 전입니다')
  return data
}

export const useMoveDate = () => useData().settings[0]?.move_date ?? null

/** 사용자당 한 줄인 설정. 옛 저장소처럼 값이 아예 없으면(undefined) 처음 값을 쓴다 */
export const useSettings = () => {
  const s: Partial<Settings> = useData().settings[0] ?? {}
  return {
    furniture_budget: s.furniture_budget ?? null,
    max_deposit: s.max_deposit === undefined ? DEFAULT_CONDITIONS.max_deposit : s.max_deposit,
    min_pyeong: s.min_pyeong === undefined ? DEFAULT_CONDITIONS.min_pyeong : s.min_pyeong,
    max_pyeong: s.max_pyeong === undefined ? DEFAULT_CONDITIONS.max_pyeong : s.max_pyeong,
  }
}
