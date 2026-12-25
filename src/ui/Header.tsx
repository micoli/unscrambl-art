import { texts } from '../i18n/texts.ts'
import { Bunny, type Mood } from './Bunny.tsx'
import { Icon } from './Icon.tsx'

interface Props {
  title: string
  mood: Mood
  touches: number
  progress: number
  onPhoto: () => void
}

export const Header = ({ title, mood, touches, progress, onPhoto }: Props) => (
  <header>
    <Bunny mood={mood} />
    <div className="label">
      <div className="names">
        <h1>{title}</h1>
        <span>{texts.touches(touches)}</span>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
        <div style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
    <button className="round" aria-label={texts.importTitle} onClick={onPhoto}>
      <Icon name="photo" />
    </button>
  </header>
)
