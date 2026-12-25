import type { AnyLevel } from '../library/library.ts'
import { DIFFICULTIES, WISHES } from '../photo/difficulty.ts'

export const describeLevel = (level: AnyLevel) => {
  const { capacity } = level.wishes
  if ('theme' in level) return { origin: 'album', level: level.id, theme: level.theme, capacity }
  const difficulty = DIFFICULTIES.find((name) => WISHES[name].capacity === capacity) ?? 'other'
  return { origin: level.origin, level: `${level.origin}/${difficulty}`, difficulty, capacity }
}
