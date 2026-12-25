import { beltOf, type GameState, isWon, touch } from './game.ts'
import type { Level, Picture } from './level.ts'
import type { Random } from './random.ts'
import { scramble } from './scramble.ts'
import { solve } from './solver.ts'

const SCRAMBLES_PER_CAPACITY = 5
const CAPACITY_STEP = 10

export const proves = (level: Level) => {
  const belt = beltOf(level.capacity)
  let state: GameState = { gems: level.scramble, belt: [] }
  for (const cell of level.proof) {
    const result = touch(level, state, belt, cell)
    if (!result) return false
    state = result.state
  }
  return isWon(level, state)
}

export interface Wishes {
  capacity: number
}

/** Always ends: a belt with room for every gem wins any scramble. */
export const makeLevel = (picture: Picture, wishes: Wishes, random: Random): Level => {
  for (let capacity = wishes.capacity; ; capacity += CAPACITY_STEP) {
    for (let index = 0; index < SCRAMBLES_PER_CAPACITY; index++) {
      const gems = scramble(picture, random)
      const proof = solve(picture, { gems, belt: [] }, beltOf(capacity), random)
      if (proof) return { ...picture, scramble: gems, capacity, proof }
    }
  }
}
