import { texts } from '../i18n/texts.ts'
import { currentGoal, type Library } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import type { Format } from '../pictures/album.ts'
import { LevelPreview } from './LevelPreview.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  library: Library
  format: Format
  way: Way
  onPlay: (id: string) => void
}

/** The shortest way back into the game: the picture left unfinished, or the next one to discover. */
export const PlayNext = ({ library, format, way, onPlay }: Props) => {
  const goal = currentGoal(library, format, way)
  if (!goal) return null

  const title = titleOf(goal.level)
  const isLarge = 'theme' in goal.level && goal.level.format === 'large'

  return (
    <button className="play-next" onClick={() => onPlay(goal.level.id)}>
      <LevelPreview level={goal.level} library={library} way={way} />
      <span>
        <small>{isLarge ? texts.largeTitle(title) : title}</small>
        {goal.started ? texts.resume : texts.starts[way]}
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5 L19 12 L8 19 z" />
      </svg>
    </button>
  )
}
