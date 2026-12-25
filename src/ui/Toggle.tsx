interface Props {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

export const Toggle = ({ label, on, onChange }: Props) => (
  <button className="toggle" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
    {label}
    <span />
  </button>
)
