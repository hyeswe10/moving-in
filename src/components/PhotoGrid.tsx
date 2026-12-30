import { useState } from 'react'
import { useAutoSave } from '../hooks/useAutoSave'
import { usePhotos } from '../hooks/usePhotos'
import type { Photo } from '../types'
import { SaveStatus } from './SaveStatus'
import { Sheet } from './Sheet'

const PhotoSheet = ({ photo, url, onDelete, onClose }: { photo: Photo; url?: string; onDelete: () => void; onClose: () => void }) => {
  const { row, set, state, retry } = useAutoSave('photos', photo.id, photo, [])
  return (
    <Sheet title="사진" side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <img className="photo-large" src={url} alt={row.label ?? '집 사진'} />
      <label className="field">
        <span className="field-label">사진 이름</span>
        <input type="text" placeholder="주방, 곰팡이" value={row.label ?? ''} onChange={(e) => set({ label: e.target.value || null })} />
      </label>
      <button type="button" className="button is-danger-quiet" onClick={onDelete}>
        사진 삭제
      </button>
    </Sheet>
  )
}

export const PhotoGrid = ({ houseId, enabled }: { houseId: string; enabled: boolean }) => {
  const { photos, urls, uploading, add, remove } = usePhotos(houseId)
  const [openId, setOpenId] = useState<string | null>(null)
  const open = photos.find((p) => p.id === openId)
  return (
    <>
      <div className="photo-grid">
        <label className={enabled ? 'photo-add' : 'photo-add is-disabled'}>
          <span aria-hidden="true">+</span>
          사진 추가
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={!enabled || uploading > 0}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ''
              if (files.length) void add(files)
            }}
          />
        </label>
        {photos.map((p) => (
          <button key={p.id} type="button" className="photo" onClick={() => setOpenId(p.id)}>
            {urls[p.path] && <img src={urls[p.path]} alt="" loading="lazy" />}
            <span>{p.label ?? '이름 없음'}</span>
          </button>
        ))}
      </div>
      {!enabled && <p className="note">아파트명을 적으면 사진을 올릴 수 있어요</p>}
      {uploading > 0 && <p className="note" role="status">사진 {uploading}장 올리는 중</p>}
      {open && (
        <PhotoSheet
          key={open.id}
          photo={open}
          url={urls[open.path]}
          onClose={() => setOpenId(null)}
          onDelete={() => {
            setOpenId(null)
            void remove(open)
          }}
        />
      )}
    </>
  )
}
