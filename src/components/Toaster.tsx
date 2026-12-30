import { useSyncExternalStore } from 'react'
import { toastStore } from '../lib/toast'

export const Toaster = () => {
  const toast = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  return (
    <div className="toaster" role="status">
      {toast && (
        <div className="toast" key={toast.id}>
          {toast.text}
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action!.run()
                toastStore.close()
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
