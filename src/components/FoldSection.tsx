import { useState, type ReactNode } from 'react'

interface Props {
  title: string
  side?: string
  defaultOpen?: boolean
  children: ReactNode
}

export const FoldSection = ({ title, side, defaultOpen = false, children }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <details className="fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <h2>{title}</h2>
        {side && <span className="fold-side">{side}</span>}
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  )
}
