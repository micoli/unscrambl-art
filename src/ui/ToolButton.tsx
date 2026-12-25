import { Icon, type IconName } from './Icon.tsx'

interface Props {
  icon: IconName
  label: string
  badge?: string
  disabled?: boolean
  onClick: () => void
}

export const ToolButton = ({ icon, label, badge, disabled, onClick }: Props) => (
  <button type="button" className={`tool ${icon}`} disabled={disabled} onClick={onClick}>
    <span className="bubble">
      <Icon name={icon} />
      {badge && <span className="badge">{badge}</span>}
    </span>
    {label}
  </button>
)
