import type { Wishes } from '../rules/makeLevel.ts'

export const DIFFICULTIES = ['gentle', 'normal', 'cheeky'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const WISHES: Record<Difficulty, Wishes> = {
  gentle: { capacity: 60, forgiving: true },
  normal: { capacity: 40, forgiving: true },
  cheeky: { capacity: 25, forgiving: false },
}
