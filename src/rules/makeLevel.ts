import { breakUp } from './breakUp.ts'
import { type GameState, groupAt, isWon, touch } from './game.ts'
import type { Level, Picture } from './level.ts'
import type { Random } from './random.ts'
import { scramble } from './scramble.ts'
import { solve } from './solver.ts'

const SCRAMBLES_PER_CAPACITY = 5
const CAPACITY_STEP = 10

export const proves = (level: Level) => {
  let state: GameState = { gems: level.scramble, belt: [] }
  for (const cell of level.proof) {
    const result = touch(level, state, level.capacity, cell)
    if (!result) return false
    state = result.state
  }
  return isWon(level, state)
}

/** Whether the first touch, wherever it lands, leaves room on the belt. */
export const isForgiving = (picture: Picture, gems: readonly number[], capacity: number) =>
  gems.every((_, cell) => groupAt(picture, gems, cell).length < capacity)

export interface Wishes {
  capacity: number
  forgiving: boolean
}

/** Always ends: a belt with room for every gem wins any scramble. */
export const makeLevel = (picture: Picture, wishes: Wishes, random: Random): Level => {
  for (let capacity = wishes.capacity; ; capacity += CAPACITY_STEP) {
    for (let index = 0; index < SCRAMBLES_PER_CAPACITY; index++) {
      const mixed = scramble(picture, random)
      const gems = wishes.forgiving ? breakUp(picture, mixed, capacity, random) : mixed
      if (!gems) continue
      const proof = solve(picture, { gems, belt: [] }, capacity, random)
      if (proof) return { ...picture, scramble: gems, capacity, proof }
    }
  }
}
