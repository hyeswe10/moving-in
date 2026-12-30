import { useEffect, useState } from 'react'
import { useStore } from './useStore'

/** 비공개 사진의 임시 주소. 한 시간짜리라 만료되기 전에 다시 받는다 */
export const usePhotoUrls = (list: string[]) => {
  const store = useStore()
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [refresh, setRefresh] = useState(0)
  const paths = list.join('\n')

  useEffect(() => {
    if (!paths) return
    let alive = true
    store.db
      .fileUrls(paths.split('\n'))
      .then((next) => alive && setUrls(next))
      .catch((e) => console.error(e))
    const timer = setTimeout(() => setRefresh((n) => n + 1), 50 * 60 * 1000)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [store, paths, refresh])

  return urls
}
