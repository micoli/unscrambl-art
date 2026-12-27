import { texts } from '../i18n/texts.ts'
import { currentGoal, type Library } from '../library/library.ts'
import type { Format } from '../pictures/album.ts'
import { PicturePreview } from './PicturePreview.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  library: Library
  format: Format
  onPlay: (id: string) => void
}

/** The shortest way back into the game: the picture left unfinished, or the next one to discover. */
export const PlayNext = ({ library, format, onPlay }: Props) => {
  const goal = currentGoal(library, format)
  if (!goal) return null

  const title = titleOf(goal.level)
  const isLarge = 'theme' in goal.level && goal.level.format === 'large'

  return (
    <button className="play-next" onClick={() => onPlay(goal.level.id)}>
      <PicturePreview picture={goal.level.picture} cell={8} />
      <span>
        <small>{isLarge ? texts.largeTitle(title) : title}</small>
        {goal.started ? texts.resume : texts.play}
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5 L19 12 L8 19 z" />
      </svg>
    </button>
  )
}
