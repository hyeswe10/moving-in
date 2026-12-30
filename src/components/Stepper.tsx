interface Props {
  label: string
  value: number | null
  onChange: (value: number | null) => void
}

/** 처음 값은 –(아직 안 봄). 0은 실제로 없다는 뜻이라 따로 고를 수 있다 */
export const Stepper = ({ label, value, onChange }: Props) => (
  <div className="stepper" role="group" aria-label={label}>
    <span className="stepper-label">{label}</span>
    <button
      type="button"
      aria-label={value === null ? `${label} 없음으로 표시` : `${label} 줄이기`}
      onClick={() => onChange(value === null ? 0 : value === 0 ? null : value - 1)}
    >
      −
    </button>
    <output aria-label={value === null ? '아직 안 봄' : undefined}>{value ?? '–'}</output>
    <button type="button" aria-label={`${label} 늘리기`} onClick={() => onChange(Math.min((value ?? 0) + 1, 99))}>
      +
    </button>
  </div>
)
