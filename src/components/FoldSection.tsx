import { useState, type ReactNode } from 'react'

interface Props {
  title: string
  /** 제목 아래 작은 글자. warn이면 빨간색 */
  sub?: { text: string; warn?: boolean } | null
  side?: string
  defaultOpen?: boolean
  children: ReactNode
}

export const FoldSection = ({ title, sub, side, defaultOpen = false, children }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <details className="fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="fold-title">
          <h2>{title}</h2>
          {sub && <span className={sub.warn ? 'fold-sub is-warn' : 'fold-sub'}>{sub.text}</span>}
        </span>
        {side && <span className="fold-side">{side}</span>}
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  )
}
