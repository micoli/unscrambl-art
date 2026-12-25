import { texts } from '../i18n/texts.ts'
import type { AnyLevel, Library } from '../library/library.ts'
import { Icon } from './Icon.tsx'
import { PicturePreview } from './PicturePreview.tsx'
import { StarRow } from './StarRow.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  level: AnyLevel
  library: Library
  open: boolean
  onPlay: () => void
}

export const LevelCard = ({ level, library, open, onPlay }: Props) => {
  const result = library.results[level.id]
  const started = (library.games[level.id]?.touches.length ?? 0) > 0

  return (
    <button className={`card ${result ? 'won' : ''}`} disabled={!open} aria-label={open ? titleOf(level) : texts.locked} onClick={onPlay}>
      <span className="sticker">{open ? <PicturePreview picture={level.picture} cell={8} /> : <Icon name="lock" />}</span>
      {started && <span className="started">{texts.started}</span>}
      <span className="name">{open ? titleOf(level) : '???'}</span>
      <StarRow stars={result?.stars ?? 0} />
    </button>
  )
}
