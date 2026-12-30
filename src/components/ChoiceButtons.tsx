interface Props {
  label: string
  options: readonly { value: string; label: string }[]
  value: string | null
  /** 같은 버튼을 다시 누르면 null */
  onChange: (value: string | null) => void
  required?: boolean
}

export const ChoiceButtons = ({ label, options, value, onChange, required }: Props) => (
  <div className="choices" role="group" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        data-value={o.value}
        aria-pressed={value === o.value}
        onClick={() => onChange(value === o.value && !required ? null : o.value)}
      >
        {o.label}
      </button>
    ))}
  </div>
)
