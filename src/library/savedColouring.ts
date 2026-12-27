import { type Colouring, startColouring, type Variant } from '../rules/colouring.ts'
import type { Step } from '../rules/deduction.ts'
import type { Picture } from '../rules/level.ts'

/** Goes up when a saved colouring can no longer be read. */
export const COLOURING_RULES = 1

export interface SavedColouring {
  rules: number
  /** How many zones the picture had, to notice that it changed. */
  zones: number
  clues: readonly number[]
  filled: readonly number[]
  hints: number
  mistakes: readonly Step[]
}

export const toSavedColouring = ({ map, clues, filled, hints, mistakes }: Colouring): SavedColouring => ({
  rules: COLOURING_RULES,
  zones: map.zones.length,
  clues,
  filled,
  hints,
  mistakes,
})

/** Null when the saved colouring does not fit the picture, for instance after the album changed. */
export const toColouring = (variant: Variant, picture: Picture, saved: SavedColouring): Colouring | null => {
  const start = startColouring(variant, picture, saved.clues)
  if (start.map.zones.length !== saved.zones) return null
  return { ...start, filled: saved.filled, hints: saved.hints, mistakes: saved.mistakes }
}
