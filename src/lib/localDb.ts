import { defaultClauseRows } from '../constants/defaultClauses'
import { DEFAULT_CONDITIONS, defaultFurniture, defaultFurnitureBudget } from '../constants/defaultFurniture'
import { getDefaultItems } from '../constants/defaultItems'
import { defaultPapers } from '../constants/defaultPapers'
import { DEFAULT_MOVE_DATE, defaultSchedules } from '../constants/defaultSchedules'
import { TABLES, type Data, type Photo, type Settings } from '../types'
import type { Db } from './db'
import { uuid } from './uuid'

const FILES = 'files'

const wait = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

const finish = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })

const furnitureRow = (f: (typeof defaultFurniture)[number]) => ({
  ...f, id: uuid(), actual: null, status: '보는 중', width_cm: null, depth_cm: null, height_cm: null, shop: null,
  delivery_date: null, created_at: new Date().toISOString(),
})

const clauseRow = (c: (typeof defaultClauseRows)[number]) => ({
  ...c, id: uuid(), is_agreed: false, created_at: new Date().toISOString(),
})

/** Supabase를 연결하기 전에 쓰는 브라우저 저장소(IndexedDB) */
export const createLocalDb = (): Db => {
  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('moving-note', 3)
    req.onupgradeneeded = (e) => {
      const names = req.result.objectStoreNames
      const tx = req.transaction!
      for (const t of TABLES) if (!names.contains(t)) req.result.createObjectStore(t, { keyPath: 'id' })
      if (!names.contains(FILES)) req.result.createObjectStore(FILES)
      if (e.oldVersion === 0) return
      // 이미 기본 항목을 채운 저장소에는 그 뒤에 생긴 기본 항목만 더 넣는다
      if (e.oldVersion < 2) for (const c of defaultClauseRows) tx.objectStore('clauses').put(clauseRow(c))
      if (e.oldVersion < 3) {
        for (const f of defaultFurniture) tx.objectStore('furniture').put(furnitureRow(f))
        const houses = tx.objectStore('houses').openCursor()
        houses.onsuccess = () => {
          const cursor = houses.result
          if (!cursor) return
          if (cursor.value.exclusive_area === undefined) cursor.update({ ...cursor.value, exclusive_area: null })
          cursor.continue()
        }
        const get = tx.objectStore('settings').get('me')
        get.onsuccess = () =>
          get.result &&
          tx.objectStore('settings').put({ furniture_budget: defaultFurnitureBudget, ...DEFAULT_CONDITIONS, ...get.result })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  const urls = new Map<string, string>()

  const db: Db = {
    userId: 'local',
    async seed() {
      const tx = (await opening).transaction(TABLES, 'readwrite')
      const done = finish(tx)
      const settings = await wait<Settings | undefined>(tx.objectStore('settings').get('me'))
      if (!settings?.is_seeded) {
        const base = () => ({ id: uuid(), created_at: new Date().toISOString() })
        tx.objectStore('settings').put({
          id: 'me', move_date: DEFAULT_MOVE_DATE, is_seeded: true, furniture_budget: defaultFurnitureBudget, ...DEFAULT_CONDITIONS,
        })
        for (const s of defaultSchedules)
          tx.objectStore('schedules').put({ ...base(), due_date: null, done_date: null, memo: null, ...s })
        for (const p of defaultPapers) tx.objectStore('papers').put({ ...base(), due_date: null, is_done: false, ...p })
        for (const c of defaultClauseRows) tx.objectStore('clauses').put(clauseRow(c))
        for (const f of defaultFurniture) tx.objectStore('furniture').put(furnitureRow(f))
        for (const i of getDefaultItems())
          tx.objectStore('items').put({ ...base(), price: null, memo: null, is_done: false, ...i })
      }
      await done
    },
    async loadAll() {
      const tx = (await opening).transaction(TABLES)
      const rows = await Promise.all(TABLES.map((t) => wait(tx.objectStore(t).getAll())))
      return Object.fromEntries(TABLES.map((t, i) => [t, rows[i]])) as unknown as Data
    },
    async save(table, id, patch, insert) {
      const tx = (await opening).transaction(table, 'readwrite')
      const done = finish(tx)
      const old = await wait(tx.objectStore(table).get(id))
      if (old || insert) tx.objectStore(table).put({ ...old, ...patch, id })
      await done
    },
    async remove(table, id) {
      const tx = (await opening).transaction([table, 'photos'], 'readwrite')
      const done = finish(tx)
      tx.objectStore(table).delete(id)
      if (table === 'houses') {
        const photos: Photo[] = await wait(tx.objectStore('photos').getAll())
        for (const p of photos) if (p.house_id === id) tx.objectStore('photos').delete(p.id)
      }
      await done
    },
    async photoPaths(houseId) {
      const photos: Photo[] = await wait((await opening).transaction('photos').objectStore('photos').getAll())
      return photos.filter((p) => p.house_id === houseId).map((p) => p.path)
    },
    async putFile(path, file) {
      const tx = (await opening).transaction(FILES, 'readwrite')
      const done = finish(tx)
      tx.objectStore(FILES).put(file, path)
      await done
    },
    async fileUrls(paths) {
      for (const path of paths) {
        if (urls.has(path)) continue
        const file = await wait<Blob | undefined>((await opening).transaction(FILES).objectStore(FILES).get(path))
        if (file) urls.set(path, URL.createObjectURL(file))
      }
      return Object.fromEntries(paths.flatMap((p) => (urls.has(p) ? [[p, urls.get(p)!]] : [])))
    },
    async removeFiles(paths) {
      const tx = (await opening).transaction(FILES, 'readwrite')
      const done = finish(tx)
      for (const path of paths) tx.objectStore(FILES).delete(path)
      await done
    },
  }
  return db
}
