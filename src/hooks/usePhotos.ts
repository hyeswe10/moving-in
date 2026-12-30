import { useEffect, useState } from 'react'
import { resizeImage } from '../lib/resizeImage'
import { keyOf } from '../lib/store'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Photo } from '../types'
import { useData, useStore } from './useStore'

export const usePhotos = (houseId: string) => {
  const store = useStore()
  const photos = useData()
    .photos.filter((p) => p.house_id === houseId)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [uploading, setUploading] = useState(0)
  const [refresh, setRefresh] = useState(0)
  const paths = photos.map((p) => p.path).join('\n')

  // 비공개 파일이라 한 시간짜리 임시 주소를 받는다. 만료되기 전에 다시 받는다
  useEffect(() => {
    let alive = true
    store.db
      .fileUrls(paths ? paths.split('\n') : [])
      .then((next) => alive && setUrls(next))
      .catch((e) => console.error(e))
    const timer = setTimeout(() => setRefresh((n) => n + 1), 50 * 60 * 1000)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [store, paths, refresh])

  const add = async (files: File[]) => {
    setUploading(files.length)
    let failed = 0
    // 사진 줄은 집 줄을 가리키므로 집이 먼저 저장돼 있어야 한다
    const ready = await store.flush(keyOf('houses', houseId))
    for (const file of files) {
      try {
        if (!ready) throw new Error('집이 아직 저장되지 않았습니다')
        const path = `${store.db.userId}/${houseId}/${uuid()}.jpg`
        await store.db.putFile(path, await resizeImage(file))
        store.create('photos', { id: uuid(), house_id: houseId, path, label: null, created_at: new Date().toISOString() }, true)
      } catch (e) {
        console.error(e)
        failed++
      }
      setUploading((n) => n - 1)
    }
    if (failed) toast(`사진 ${failed}장을 올리지 못했어요. 인터넷을 확인하고 다시 골라 주세요`)
  }

  const remove = async (photo: Photo) => {
    try {
      await store.db.removeFiles([photo.path])
      if (await store.remove('photos', photo.id)) return
    } catch (e) {
      console.error(e)
    }
    toast('사진을 지우지 못했어요. 인터넷을 확인해 주세요')
  }

  return { photos, urls, uploading, add, remove }
}
