import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { blankHouse } from '../constants/houseFields'
import type { Data } from '../types'
import type { Db } from './db'
import { Store } from './store'

const setup = async (saved = new Map<string, string>()) => {
  const data: Data = { houses: [{ ...blankHouse, id: 'h', apt_name: 'A' }], photos: [], papers: [], clauses: [], items: [], furniture: [], costs: [], schedules: [], settings: [] }
  const net = { online: true }
  const calls: unknown[] = []
  const need = () => {
    if (!net.online) throw new Error('offline')
  }
  const db: Db = {
    userId: 'u',
    seed: async () => {},
    loadAll: async () => (need(), structuredClone(data)),
    save: async (table, id, patch, insert) => {
      need()
      const { updated_at: _, ...rest } = patch as Record<string, unknown>
      calls.push([table, id, rest, insert])
    },
    remove: async (table, id) => (need(), void calls.push(['remove', table, id])),
    photoPaths: async () => [],
    putFile: async () => {},
    fileUrls: async () => ({}),
    removeFiles: async () => {},
  }
  const storage = {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => void saved.set(k, v),
    removeItem: (k: string) => void saved.delete(k),
  }
  const store = new Store(db, storage)
  await store.load()
  return { store, calls, net, data, saved }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => vi.useRealTimers())

test('0.5초 멈추면 바뀐 필드만 한 번에 보낸다', async () => {
  const { store, calls } = await setup()
  store.edit('houses', 'h', { dong: '1' })
  await vi.advanceTimersByTimeAsync(300)
  store.edit('houses', 'h', { dong: '104', ho: '2' })
  expect(store.get().saves['houses/h']).toBe('saving')
  await vi.advanceTimersByTimeAsync(499)
  expect(calls).toEqual([])
  await vi.advanceTimersByTimeAsync(1)
  expect(calls).toEqual([['houses', 'h', { dong: '104', ho: '2' }, false]])
  expect(store.get().saves['houses/h']).toBe('saved')
})

test('실패하면 값을 남기고, 다시 저장하면 합쳐 보낸다', async () => {
  const { store, calls, net } = await setup()
  net.online = false
  store.edit('houses', 'h', { dong: '104' })
  await vi.advanceTimersByTimeAsync(500)
  expect(store.get()).toMatchObject({ hasError: true, saves: { 'houses/h': 'error' } })
  expect(store.get().data!.houses[0].dong).toBe('104')
  net.online = true
  store.edit('houses', 'h', { ho: '9' })
  expect(await store.flushAll()).toBe(true)
  expect(calls).toEqual([['houses', 'h', { dong: '104', ho: '9' }, false]])
  expect(store.get().hasError).toBe(false)
})

test('못 보낸 변경은 새로고침 뒤에도 남아 다시 보내진다', async () => {
  const first = await setup()
  first.net.online = false
  first.store.edit('houses', 'h', { memo: '외풍' })
  await vi.advanceTimersByTimeAsync(500)
  const second = await setup(first.saved)
  expect(second.store.get().data!.houses[0].memo).toBe('외풍')
  await vi.advanceTimersByTimeAsync(0)
  expect(second.calls).toEqual([['houses', 'h', { memo: '외풍' }, false]])
  expect(second.saved.size).toBe(0)
})

test('다시 불러와도 저장 전 값을 덮지 않는다', async () => {
  const { store, data } = await setup()
  store.edit('houses', 'h', { dong: '7' })
  data.houses[0].ho = '다른 기기'
  await store.load()
  expect(store.get().data!.houses[0]).toMatchObject({ dong: '7', ho: '다른 기기' })
})

test('지우기에 실패하면 되돌린다', async () => {
  const { store, net } = await setup()
  net.online = false
  expect(await store.remove('houses', 'h')).toBe(false)
  expect(store.get().data!.houses).toHaveLength(1)
  net.online = true
  expect(await store.remove('houses', 'h')).toBe(true)
  expect(store.get().data!.houses).toHaveLength(0)
})

test('지우고 바로 되돌리면 삭제가 끝난 뒤 다시 만든다', async () => {
  const { store, calls } = await setup()
  const row = store.get().data!.houses[0]
  const removing = store.remove('houses', 'h')
  store.create('houses', row, true)
  await vi.advanceTimersByTimeAsync(10)
  await removing
  expect(calls.map((c) => (c as unknown[])[0])).toEqual(['remove', 'houses'])
  expect(store.get().data!.houses).toHaveLength(1)
})
