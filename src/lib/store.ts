import type { Data, RowMap, Table } from '../types'
import type { Db } from './db'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

/** 아직 서버에 닿지 않은 변경. 바뀐 필드만 모은다 */
interface Draft {
  table: Table
  id: string
  insert: boolean
  patch: Record<string, unknown>
  sending: Record<string, unknown>
  failed: boolean
  timer?: ReturnType<typeof setTimeout>
  inflight?: Promise<boolean>
}

export interface Snapshot {
  data: Data | null
  loadFailed: boolean
  hasError: boolean
  saves: Record<string, SaveState>
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>
type AnyRow = { id: string } & Record<string, unknown>

const DELAY = 500
export const keyOf = (table: Table, id: string) => `${table}/${id}`

/**
 * 화면의 모든 데이터와 자동 저장을 맡는다.
 * 입력은 화면에 바로 반영하고 0.5초 뒤 바뀐 필드만 보낸다. 실패하면 값을 그대로 두고,
 * 새로고침해도 잃지 않도록 못 보낸 변경을 localStorage에도 적어 둔다.
 */
export class Store {
  readonly db: Db
  private storage: Storage
  private storageKey: string
  private drafts = new Map<string, Draft>()
  private removing = new Map<string, Promise<unknown>>()
  private saved = new Set<string>()
  private listeners = new Set<() => void>()
  private version = 0
  private seeded = false
  private snapshot: Snapshot = { data: null, loadFailed: false, hasError: false, saves: {} }

  constructor(db: Db, storage: Storage = localStorage) {
    this.db = db
    this.storage = storage
    this.storageKey = `moving-note-drafts:${db.userId}`
    for (const d of JSON.parse(storage.getItem(this.storageKey) ?? '[]') as Draft[])
      this.drafts.set(keyOf(d.table, d.id), { ...d, sending: {}, failed: false })
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }
  get = () => this.snapshot

  private emit(change: Partial<Snapshot> = {}) {
    const saves: Record<string, SaveState> = {}
    for (const key of this.saved) saves[key] = 'saved'
    for (const [key, d] of this.drafts) saves[key] = d.failed ? 'error' : 'saving'
    const hasError = [...this.drafts.values()].some((d) => d.failed)
    this.snapshot = { ...this.snapshot, ...change, saves, hasError }
    this.listeners.forEach((l) => l())
  }

  private persist() {
    const list = [...this.drafts.values()].map(({ table, id, insert, patch, sending }) => ({
      table, id, insert, patch: { ...sending, ...patch },
    }))
    try {
      if (list.length) this.storage.setItem(this.storageKey, JSON.stringify(list))
      else this.storage.removeItem(this.storageKey)
    } catch {
      // 저장 공간이 막혀 있어도 화면과 서버 저장은 계속된다
    }
  }

  private setRows(table: Table, change: (rows: AnyRow[]) => AnyRow[]) {
    const data = this.snapshot.data
    if (!data) return
    this.version++
    this.snapshot = { ...this.snapshot, data: { ...data, [table]: change(data[table] as unknown as AnyRow[]) } }
  }

  /** 불러온 값 위에 아직 못 보낸 변경을 덮는다 */
  private overlay(data: Data): Data {
    const next = { ...data } as unknown as Record<Table, AnyRow[]>
    for (const d of this.drafts.values()) {
      const patch = { ...d.sending, ...d.patch }
      if (next[d.table].some((r) => r.id === d.id))
        next[d.table] = next[d.table].map((r) => (r.id === d.id ? { ...r, ...patch } : r))
      else if (d.insert) next[d.table] = [...next[d.table], { ...patch, id: d.id }]
    }
    return next as unknown as Data
  }

  async load() {
    const version = this.version
    try {
      if (!this.seeded) {
        await this.db.seed()
        this.seeded = true
      }
      const data = await this.db.loadAll()
      // 불러오는 사이에 고친 값이 있으면 옛 값으로 덮지 않는다
      if (this.snapshot.data && version !== this.version) return
      this.emit({ data: this.overlay(data), loadFailed: false })
      void this.flushAll()
    } catch (e) {
      console.error(e)
      if (!this.snapshot.data) this.emit({ loadFailed: true })
    }
  }

  private stage(table: Table, id: string, patch: object, insert: boolean, now: boolean) {
    const key = keyOf(table, id)
    const d: Draft = this.drafts.get(key) ?? { table, id, insert, patch: {}, sending: {}, failed: false }
    d.insert ||= insert
    d.patch = { ...d.patch, ...patch }
    d.failed = false
    clearTimeout(d.timer)
    d.timer = setTimeout(() => void this.flush(key), now ? 0 : DELAY)
    this.drafts.set(key, d)
    this.persist()
    this.emit()
  }

  create<T extends Table>(table: T, row: RowMap[T], now = false) {
    this.setRows(table, (rows) => [...rows.filter((r) => r.id !== row.id), row as unknown as AnyRow])
    const { id, ...patch } = row
    this.stage(table, id, patch, true, now)
  }

  edit<T extends Table>(table: T, id: string, patch: Partial<RowMap[T]>, now = false) {
    const full = table === 'houses' ? { ...patch, updated_at: new Date().toISOString() } : patch
    this.setRows(table, (rows) => rows.map((r) => (r.id === id ? { ...r, ...full } : r)))
    this.stage(table, id, full, false, now)
  }

  /** 기다리는 변경을 바로 보낸다. 모두 저장됐으면 true */
  async flush(key: string): Promise<boolean> {
    const d = this.drafts.get(key)
    if (!d) return true
    clearTimeout(d.timer)
    if (d.inflight) {
      const ok = await d.inflight
      return ok ? this.flush(key) : false
    }
    d.inflight = this.send(d)
    const ok = await d.inflight
    d.inflight = undefined
    this.version++
    if (ok && !Object.keys(d.patch).length && this.drafts.get(key) === d) {
      this.drafts.delete(key)
      this.saved.add(key)
    }
    this.persist()
    this.emit()
    return ok
  }

  private async send(d: Draft) {
    d.sending = d.patch
    d.patch = {}
    d.failed = false
    this.emit()
    try {
      await this.removing.get(keyOf(d.table, d.id))
      await this.db.save(d.table, d.id, d.sending, d.insert)
      d.insert = false
      d.sending = {}
      return true
    } catch (e) {
      console.error(e)
      d.patch = { ...d.sending, ...d.patch }
      d.sending = {}
      d.failed = true
      return false
    }
  }

  async flushAll() {
    // 사진 줄은 집 줄이 있어야 저장되므로 집부터 보낸다
    const keys = [...this.drafts.keys()].sort((a, b) => Number(b.startsWith('houses/')) - Number(a.startsWith('houses/')))
    let ok = true
    for (const key of keys) ok = (await this.flush(key)) && ok
    return ok
  }

  hasPending() {
    return this.drafts.size > 0
  }

  /** 화면에서 먼저 지우고, 실패하면 되돌린 뒤 false를 준다 */
  async remove(table: Table, id: string): Promise<boolean> {
    const key = keyOf(table, id)
    const before = (this.snapshot.data?.[table] as unknown as AnyRow[] | undefined)?.find((r) => r.id === id)
    const draft = this.drafts.get(key)
    clearTimeout(draft?.timer)
    this.drafts.delete(key)
    this.setRows(table, (rows) => rows.filter((r) => r.id !== id))
    if (table === 'houses') {
      this.setRows('photos', (rows) => rows.filter((r) => r.house_id !== id))
      for (const [k, d] of this.drafts) if (d.table === 'photos' && d.patch.house_id === id) this.drafts.delete(k)
    }
    this.persist()
    this.emit()
    const work = (async () => {
      await draft?.inflight
      await this.db.remove(table, id)
    })()
    this.removing.set(key, work.catch(() => {}))
    try {
      await work
      return true
    } catch (e) {
      console.error(e)
      if (before) this.setRows(table, (rows) => (rows.some((r) => r.id === id) ? rows : [...rows, before]))
      if (draft && !this.drafts.has(key)) this.drafts.set(key, { ...draft, inflight: undefined, failed: true })
      return false
    } finally {
      this.removing.delete(key)
      this.version++
      this.persist()
      this.emit()
    }
  }
}
