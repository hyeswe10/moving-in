import type { SaveState } from '../lib/store'

const text = { idle: '', saving: '저장 중', saved: '저장됨', error: '저장 실패' }

export const SaveStatus = ({ state, retry }: { state: SaveState; retry: () => void }) => (
  <span className={`save-status is-${state}`} role="status">
    {text[state]}
    {state === 'error' && (
      <button type="button" className="text-button" onClick={retry}>
        다시 저장
      </button>
    )}
  </span>
)
