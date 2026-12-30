import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

interface Props {
  title: string
  side?: ReactNode
  onClose: () => void
  children: ReactNode
}

/** 폰에서는 아래에서, PC에서는 가운데에 뜨는 창 */
export const Sheet = ({ title, side, onClose, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(e) => {
        // 파일 고르기 창을 취소해도 cancel이 올라오므로 이 창의 것만 받는다
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet-inner">
        <header className="sheet-header">
          <h2>{title}</h2>
          {side}
          <button type="button" className="icon-button" aria-label="닫기" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

interface ConfirmProps {
  title: string
  text: string
  action: string
  /** 지우기처럼 되돌릴 수 없는 일이면 danger(기본) */
  tone?: 'danger' | 'primary'
  onConfirm: () => void
  onClose: () => void
}

export const Confirm = ({ title, text, action, tone = 'danger', onConfirm, onClose }: ConfirmProps) => (
  <Sheet title={title} onClose={onClose}>
    <p>{text}</p>
    <div className="button-row">
      <button type="button" className="button" onClick={onClose}>
        취소
      </button>
      <button type="button" className={`button is-${tone}`} onClick={onConfirm}>
        {action}
      </button>
    </div>
  </Sheet>
)
