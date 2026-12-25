interface Props {
  label: string
  value: number
  shown: string
  least: number
  most: number
  step: number
  onChange: (value: number) => void
}

export const Slider = ({ label, value, shown, least, most, step, onChange }: Props) => (
  <label className="slider">
    <span>
      {label} <b>{shown}</b>
    </span>
    <input type="range" min={least} max={most} step={step} value={value} onChange={(event) => onChange(event.target.valueAsNumber)} />
  </label>
)
