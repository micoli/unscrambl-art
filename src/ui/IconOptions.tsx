import { ChoiceIcon, type ChoiceIconName } from './ChoiceIcon.tsx'

interface Props<Option extends ChoiceIconName> {
  label: string
  options: readonly Option[]
  names: Readonly<Record<Option, string>>
  value: Option
  onChange: (value: Option) => void
}

export const IconOptions = <Option extends ChoiceIconName>({ label, options, names, value, onChange }: Props<Option>) => (
  <div className="options" role="radiogroup" aria-label={label}>
    {options.map((option) => (
      <button key={option} role="radio" aria-checked={option === value} onClick={() => onChange(option)}>
        <ChoiceIcon name={option} />
        {names[option]}
      </button>
    ))}
  </div>
)
