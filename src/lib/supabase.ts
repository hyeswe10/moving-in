import { createClient } from '@supabase/supabase-js'
import { defaultClauseRows } from '../constants/defaultClauses'
import { defaultFurniture, defaultFurnitureBudget } from '../constants/defaultFurniture'
import { getDefaultItems } from '../constants/defaultItems'
import { defaultPapers } from '../constants/defaultPapers'
import { DEFAULT_MOVE_DATE, defaultSchedules } from '../constants/defaultSchedules'
import { TABLES, type Data, type Settings } from '../types'
import type { Db } from './db'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** 주소와 키가 없으면 null. 이때 앱은 브라우저 저장소로 동작한다 */
export const supabase = url && key ? createClient(url, key, { db: { schema: 'moving_note' } }) : null

// 스키마 이름이 타입에 들어가므로 만들어진 클라이언트에서 타입을 가져온다
type Client = NonNullable<typeof supabase>

const BUCKET = 'house-photos'
const URL_SECONDS = 60 * 60
const timeout = () => AbortSignal.timeout(15000)

const check = <T extends { error: unknown }>(result: T): T => {
  if (result.error) throw result.error
  return result
}

export const createSupabaseDb = (client: Client, userId: string): Db => {
  const files = client.storage.from(BUCKET)
  return {
    userId,
    async seed() {
      check(
        await client
          .rpc('seed_defaults', {
            p_move_date: DEFAULT_MOVE_DATE,
            p_schedules: defaultSchedules,
            p_papers: defaultPapers,
            p_items: getDefaultItems(),
            p_clauses: defaultClauseRows,
            p_furniture: defaultFurniture,
            p_furniture_budget: defaultFurnitureBudget,
          })
          .abortSignal(timeout()),
      )
    },
    async loadAll() {
      const results = await Promise.all(
        TABLES.map(async (t) => {
          const { data } = check(await client.from(t).select('*').abortSignal(timeout()))
          return [t, t === 'settings' ? (data as Settings[]).map((s) => ({ ...s, id: 'me' })) : data]
        }),
      )
      return Object.fromEntries(results) as Data
    },
    async save(table, id, patch, insert) {
      if (table === 'settings') check(await client.from(table).update(patch).eq('user_id', userId).abortSignal(timeout()))
      else if (insert) check(await client.from(table).upsert({ ...patch, id }).abortSignal(timeout()))
      else check(await client.from(table).update(patch).eq('id', id).abortSignal(timeout()))
    },
    async remove(table, id) {
      check(await client.from(table).delete().eq('id', id).abortSignal(timeout()))
    },
    async photoPaths(houseId) {
      const { data } = check(await client.from('photos').select('path').eq('house_id', houseId).abortSignal(timeout()))
      return (data as { path: string }[]).map((p) => p.path)
    },
    async putFile(path, file) {
      check(await files.upload(path, file, { contentType: 'image/jpeg' }))
    },
    async fileUrls(paths) {
      if (!paths.length) return {}
      const { data } = check(await files.createSignedUrls(paths, URL_SECONDS))
      return Object.fromEntries((data ?? []).filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]))
    },
    async removeFiles(paths) {
      if (paths.length) check(await files.remove(paths))
    },
  }
}
