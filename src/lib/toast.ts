export interface Toast {
  id: number
  text: string
  action?: { label: string; run: () => void }
}

let current: Toast | null = null
let timer: ReturnType<typeof setTimeout>
const listeners = new Set<() => void>()

const set = (next: Toast | null) => {
  current = next
  listeners.forEach((l) => l())
}

export const toastStore = {
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
  get: () => current,
  close: () => set(null),
}

/** 5초 동안 보이는 알림. undo를 주면 되돌리기 버튼이 붙는다 */
export const toast = (text: string, undo?: () => void) => {
  clearTimeout(timer)
  set({ id: Date.now(), text, action: undo && { label: '되돌리기', run: undo } })
  timer = setTimeout(() => set(null), 5000)
}
