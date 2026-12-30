import type { FieldInput, HouseField } from '../constants/houseFields'
import type { House } from '../types'
import { ChoiceButtons } from './ChoiceButtons'
import { DateInput, NumberInput } from './Inputs'
import { Stepper } from './Stepper'

interface Props {
  fields: HouseField[]
  house: House
  set: (patch: Partial<House>) => void
}

/** 항목 목록을 입력 칸으로 그린다 */
export const FieldGrid = ({ fields, house, set }: Props) => {
  const draw = (input: FieldInput, label: string) => {
    const value = house[input.key]
    const change = (v: unknown) => set({ [input.key]: v } as Partial<House>)
    switch (input.type) {
      case 'text':
        return (
          <input
            type="text"
            autoComplete="off"
            aria-label={label}
            placeholder={input.placeholder}
            value={(value as string | null) ?? ''}
            onChange={(e) => change(e.target.value || (input.key === 'apt_name' ? '' : null))}
          />
        )
      case 'number':
        return <NumberInput {...input} label={label} value={value as number | null} onChange={change} />
      case 'stepper':
        return <Stepper label={label} value={value as number | null} onChange={change} />
      case 'choice':
        return (
          <ChoiceButtons
            label={label}
            options={input.options.map((o) => ({ value: o, label: o }))}
            value={value as string | null}
            onChange={change}
          />
        )
      case 'date':
        return <DateInput label={label} value={value as string | null} onChange={change} />
      case 'check':
        return (
          <label className="check-line">
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => change(e.target.checked)} />
            {input.text}
          </label>
        )
    }
  }

  return (
    <div className="field-grid">
      {fields.map((f) => {
        const note = f.note?.(house)
        const isStepper = f.inputs[0].type === 'stepper'
        return (
          <div key={f.label} className={f.half ? 'field is-half' : 'field'}>
            {!isStepper && (
              <p className="field-label">
                {f.label}
                {f.required && <span className="required"> 필수</span>}
              </p>
            )}
            <div className={f.inputs.length > 1 ? 'field-pair' : undefined}>
              {f.inputs.map((input, i) => (
                <div key={input.key}>{draw(input, f.inputs.length > 1 ? `${f.label} ${i + 1}번째 칸` : f.label)}</div>
              ))}
            </div>
            {note && <p className={note.warn ? 'note is-warn' : 'note'}>{note.text}</p>}
          </div>
        )
      })}
    </div>
  )
}
