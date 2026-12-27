import { texts } from '../i18n/texts.ts'
import type { AnyLevel, Library } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import { isWonIn, starsIn, startedIn, wayFor } from '../library/progress.ts'
import { ColouredMark } from './ColouredMark.tsx'
import { LevelPreview } from './LevelPreview.tsx'
import { LockedHeart } from './LockedHeart.tsx'
import { StarRow } from './StarRow.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  level: AnyLevel
  library: Library
  way: Way
  open: boolean
  onPlay: () => void
}

export const LevelCard = ({ level, library, way: chosen, open, onPlay }: Props) => {
  const way = wayFor(level, chosen)
  const won = isWonIn(library, way, level.id)
  const started = startedIn(library, way).includes(level.id)

  return (
    <button className={`card ${won ? 'won' : ''}`} disabled={!open} aria-label={open ? titleOf(level) : texts.locked} onClick={onPlay}>
      <span className="sticker">{open ? <LevelPreview level={level} library={library} way={way} /> : <LockedHeart />}</span>
      {started && <span className="started">{texts.started}</span>}
      {open && <span className="name">{titleOf(level)}</span>}
      {open && (way === 'guided' ? <ColouredMark coloured={won} /> : <StarRow stars={starsIn(library, way, level.id)} />)}
    </button>
  )
}
