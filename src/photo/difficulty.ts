import type { Wishes } from '../rules/makeLevel.ts'

export const DIFFICULTIES = ['gentle', 'normal', 'cheeky'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const WISHES: Record<Difficulty, Wishes> = {
  gentle: { capacity: 60 },
  normal: { capacity: 40 },
  cheeky: { capacity: 25 },
}
