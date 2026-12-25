import type { Level } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'

/** A level being played, with what is needed to make another one like it. */
export interface Round {
  id: number
  title: string
  level: Level
  wishes: Wishes
}
