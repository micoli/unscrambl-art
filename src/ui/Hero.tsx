import { texts } from '../i18n/texts.ts'
import { Bunny } from './Bunny.tsx'
import { Icon } from './Icon.tsx'
import { Sparkles } from './Sparkles.tsx'

interface Props {
  /** What the player collects in the album: stars, or coloured pictures. */
  mark: '★' | '♥'
  won: number
  all: number
  label: string
  onSettings: () => void
}

export const Hero = ({ mark, won, all, label, onSettings }: Props) => (
  <div className="hero">
    <Sparkles />
    <button className="round" aria-label={texts.settings} onClick={onSettings}>
      <Icon name="settings" />
    </button>
    <Bunny mood={won > 0 ? 'delighted' : 'calm'} />
    <h1>Unscrambl’Art</h1>
    <div className="meter" role="img" aria-label={label}>
      <div style={{ width: `${(won / all) * 100}%` }} />
      <span>
        {mark} {won} / {all}
      </span>
    </div>
  </div>
)
