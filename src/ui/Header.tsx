import type { ReactNode } from 'react'
import { texts } from '../i18n/texts.ts'
import { Bunny, type Mood } from './Bunny.tsx'
import { Icon } from './Icon.tsx'

interface Props {
  title: string
  mood: Mood
  /** How the game is going, next to the title. */
  detail: ReactNode
  progress: number
  onHome: () => void
}

export const Header = ({ title, mood, detail, progress, onHome }: Props) => (
  <header>
    <Bunny mood={mood} />
    <div className="label">
      <div className="names">
        <h1>{title}</h1>
        <span>{detail}</span>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
        <div style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
    <button className="round" aria-label={texts.home} onClick={onHome}>
      <Icon name="home" />
    </button>
  </header>
)
