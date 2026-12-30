import { createContext, useContext, useSyncExternalStore } from 'react'
import type { Store } from '../lib/store'
import type { Data } from '../types'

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
