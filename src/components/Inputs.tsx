import { useState } from 'react'
import { won } from '../lib/money'

interface NumberProps {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  decimal?: boolean
  unit?: string
  placeholder?: string
  max?: number
}

const parse = (text: string, decimal?: boolean) => {
  const n = decimal ? parseFloat(text) : parseInt(text, 10)
  return Number.isNaN(n) ? null : n
}

/** 적는 동안에는 적은 그대로, 칸을 벗어나면 쉼표를 넣어 보여준다 */
export const NumberInput = ({ label, value, onChange, decimal, unit, placeholder, max = 999999999 }: NumberProps) => {
  const [typing, setTyping] = useState<string | null>(null)
  const shown = value === null ? '' : unit === '년' ? String(value) : won(value)
  return (
    <span className="number-input">
      <input
        type="text"
        inputMode={decimal ? 'decimal' : 'numeric'}
        autoComplete="off"
        aria-label={unit ? `${label} (${unit})` : label}
        placeholder={placeholder}
        value={typing ?? shown}
        onFocus={() => setTyping(value === null ? '' : String(value))}
        onBlur={() => setTyping(null)}
        onChange={(e) => {
          const text = e.target.value.replace(decimal ? /[^\d.]/g : /\D/g, '')
          const next = parse(text, decimal)
          if (next !== null && next > max) return
          setTyping(text)
          if (next !== value) onChange(next)
        }}
      />
      {unit && <span aria-hidden="true">{unit}</span>}
    </span>
  )
}

interface DateProps {
  label: string
  value: string | null
  onChange: (value: string | null) => void
  max?: string
  /** 비울 수 없는 칸. 지우면 원래 값으로 돌아간다 */
  required?: boolean
}

/** 연도를 적는 중간값(0002년 등)은 넘기지 않는다 */
export const DateInput = ({ label, value, onChange, max, required }: DateProps) => {
  const [typing, setTyping] = useState<string | null>(null)
  return (
    <input
      type="date"
      aria-label={label}
      value={typing ?? value ?? ''}
      min="2000-01-01"
      max={max ?? '2099-12-31'}
      onBlur={() => setTyping(null)}
      onChange={(e) => {
        const next = e.target.value
        setTyping(next)
        if (!next) {
          if (!required) onChange(null)
        } else if (next >= '2000-01-01' && next <= (max ?? '2099-12-31')) onChange(next)
      }}
    />
  )
}
