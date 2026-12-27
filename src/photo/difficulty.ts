import type { Wishes } from '../rules/makeLevel.ts'

export const DIFFICULTIES = ['gentle', 'normal', 'cheeky', 'crafty', 'expert'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const WISHES: Record<Difficulty, Wishes> = {
  gentle: { capacity: 60 },
  normal: { capacity: 40 },
  cheeky: { capacity: 25 },
  crafty: { capacity: 35 },
  expert: { capacity: 30 },
}

/** Cells along each side, for the difficulties that do not leave it to the player. */
export const IMPOSED_SIZES: Partial<Record<Difficulty, number>> = { crafty: 36, expert: 42 }
