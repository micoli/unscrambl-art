import { texts } from '../i18n/texts.ts'
import type { AnyLevel } from '../library/library.ts'

export const titleOf = (level: AnyLevel) => {
  if ('theme' in level) return texts.pictures[level.name]
  return level.origin === 'photo' ? texts.photoNumber(level.number) : texts.giftNumber(level.number)
}
