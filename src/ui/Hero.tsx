import { texts } from '../i18n/texts.ts'
import { Bunny } from './Bunny.tsx'
import { Icon } from './Icon.tsx'
import { Sparkles } from './Sparkles.tsx'

interface Props {
  stars: number
  all: number
  onSettings: () => void
}

export const Hero = ({ stars, all, onSettings }: Props) => (
  <div className="hero">
    <Sparkles />
    <button className="round" aria-label={texts.settings} onClick={onSettings}>
      <Icon name="settings" />
    </button>
    <Bunny mood={stars > 0 ? 'delighted' : 'calm'} />
    <h1>Unscrambl’Art</h1>
    <div className="meter" role="img" aria-label={texts.albumStars(stars, all)}>
      <div style={{ width: `${(stars / all) * 100}%` }} />
      <span>
        ★ {stars} / {all}
      </span>
    </div>
  </div>
)
