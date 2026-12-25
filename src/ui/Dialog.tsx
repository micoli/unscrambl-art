import type { ReactNode } from 'react'
import { Bunny, type Mood } from './Bunny.tsx'

interface Props {
  mood: Mood
  title: string
  text: string
  extra?: ReactNode
  children: ReactNode
}

export const Dialog = ({ mood, title, text, extra, children }: Props) => (
  <div className={`dialog ${mood}`} role="dialog" aria-label={title}>
    <Bunny mood={mood} />
    <h2>{title}</h2>
    {extra}
    <p>{text}</p>
    <div className="choices">{children}</div>
  </div>
)
