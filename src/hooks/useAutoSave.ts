import { useEffect, useState } from 'react'
import { keyOf } from '../lib/store'
import type { RowMap, Table } from '../types'
import { useData, useSnapshot, useStore } from './useStore'

/**
 * 한 줄을 자동 저장으로 고친다. 필수 값이 채워지는 순간 줄이 생기고,
 * 이미 있는 줄에서 필수 값을 지우면 화면에만 비워 두고 저장하지 않는다.
 */
export const useAutoSave = <T extends Table>(
  table: T,
  id: string,
  blank: RowMap[T],
  required: (keyof RowMap[T])[],
) => {
  const store = useStore()
  const rows = useData()[table] as RowMap[T][]
  const { saves } = useSnapshot()
  const stored = rows.find((r) => r.id === id)
  const [unsaved, setUnsaved] = useState<Partial<RowMap[T]>>({})
  const row = { ...blank, ...stored, ...unsaved, id } as RowMap[T]
  const isBlank = (value: unknown) => !String(value ?? '').trim()

  const set = (patch: Partial<RowMap[T]>, now = false) => {
    const merged = { ...unsaved, ...patch }
    if (!stored) {
      const next = { ...row, ...merged, created_at: new Date().toISOString() } as RowMap[T]
      if (table === 'houses') (next as RowMap['houses']).updated_at = new Date().toISOString()
      if (required.some((k) => isBlank(next[k]))) return setUnsaved(merged)
      setUnsaved({})
      return store.create(table, next, now)
    }
    const rest: Partial<RowMap[T]> = {}
    const valid: Partial<RowMap[T]> = {}
    for (const k of Object.keys(merged) as (keyof RowMap[T])[])
      (required.includes(k) && isBlank(merged[k]) ? rest : valid)[k] = merged[k]
    setUnsaved(rest)
    if (Object.keys(valid).length) store.edit(table, id, valid, now)
  }

  // 화면을 나갈 때 남은 변경을 바로 보낸다
  useEffect(() => () => void store.flush(keyOf(table, id)), [store, table, id])

  return {
    row,
    set,
    exists: Boolean(stored),
    missing: Boolean(stored) && required.some((k) => isBlank(row[k])),
    state: saves[keyOf(table, id)] ?? 'idle',
    retry: () => void store.flush(keyOf(table, id)),
  }
}
