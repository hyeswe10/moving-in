import type { Data, Table } from '../types'

/** 저장소가 해야 하는 일. Supabase와 브라우저 저장소가 같은 모양을 따른다 */
export interface Db {
  userId: string
  /** 처음 한 번만 기본 일정·서류·물건을 채운다 */
  seed(): Promise<void>
  loadAll(): Promise<Data>
  /** 바뀐 필드만 보낸다. insert면 없을 때 새로 만든다 */
  save(table: Table, id: string, patch: object, insert: boolean): Promise<void>
  remove(table: Table, id: string): Promise<void>
  photoPaths(houseId: string): Promise<string[]>
  putFile(path: string, file: Blob): Promise<void>
  fileUrls(paths: string[]): Promise<Record<string, string>>
  removeFiles(paths: string[]): Promise<void>
}
