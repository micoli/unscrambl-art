import type { AnyLevel, Library } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import { isWonIn } from '../library/progress.ts'
import { PictureOutline } from './PictureOutline.tsx'
import { PicturePreview } from './PicturePreview.tsx'

interface Props {
  level: AnyLevel
  library: Library
  way: Way
}

/** Never gives away the colours of a mystery. */
export const LevelPreview = ({ level, library, way }: Props) =>
  way === 'mystery' && !isWonIn(library, way, level.id) ? (
    <PictureOutline picture={level.picture} cell={8} />
  ) : (
    <PicturePreview picture={level.picture} cell={8} />
  )
