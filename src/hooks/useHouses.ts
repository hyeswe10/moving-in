import { useNavigate } from 'react-router-dom'
import type { Store } from '../lib/store'
import { uuid } from '../lib/uuid'
import { useData } from './useStore'

export const useHouses = () =>
  [...useData().houses].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))

/** 새 id로 빈 입력 화면을 연다. 줄은 아파트명을 적을 때 생긴다 */
export const useAddHouse = () => {
  const navigate = useNavigate()
  return () => navigate(`/houses/${uuid()}`, { state: { isNew: true } })
}

/** DB 줄을 지워도 저장소 파일은 남으므로 파일을 먼저 지운다 */
export const deleteHouse = async (store: Store, id: string) => {
  try {
    await store.db.removeFiles(await store.db.photoPaths(id))
  } catch (e) {
    console.error(e)
    return false
  }
  const ok = await store.remove('houses', id)
  if (!ok) void store.load()
  return ok
}
