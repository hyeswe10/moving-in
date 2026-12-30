import { CHECK_OPTIONS } from '../constants/checkFields'
import type { CheckValue } from '../types'
import { ChoiceButtons } from './ChoiceButtons'

interface Props {
  label: string
  hint: string
  value: CheckValue | null
  onChange: (value: CheckValue | null) => void
}

export const CheckRow = ({ label, hint, value, onChange }: Props) => (
  <div className="check-row">
    <p className="check-row-label">{label}</p>
    <p className="hint">{hint}</p>
    <ChoiceButtons label={label} options={CHECK_OPTIONS} value={value} onChange={(v) => onChange(v as CheckValue | null)} />
  </div>
)
