import { type Belt, EMPTY, type GameState, homeCount, isHome, isStuck, isWon, type TouchResult, touch } from './game.ts'
import type { Picture } from './level.ts'
import type { Random } from './random.ts'
import { regions } from './regions.ts'

interface Candidate {
  cell: number
  result: TouchResult
}

const candidates = (picture: Picture, state: GameState, belt: Belt, random: Random): Candidate[] => {
  const liftable = state.gems.map((gem, cell) => (isHome(picture, state.gems, cell) ? EMPTY : gem))
  return regions(picture, liftable).flatMap((group) => {
    const room = Math.min(belt.handful, belt.capacity - state.belt.length)
    const starts = group.length <= room ? [group[0]!] : [group[0]!, group.at(-1)!, group[Math.floor(random() * group.length)]!]
    return [...new Set(starts)].flatMap((cell) => {
      const result = touch(picture, state, belt, cell)
      return result && !isStuck(picture, result.state, belt.capacity) ? [{ cell, result }] : []
    })
  })
}

const attempt = (picture: Picture, start: GameState, belt: Belt, random: Random, caution: number, noise: number, limit: number) => {
  const touches: number[] = []
  let state = start
  while (!isWon(picture, state)) {
    if (touches.length >= limit) return null
    let best: Candidate | null = null
    let bestScore = Number.NEGATIVE_INFINITY
    for (const candidate of candidates(picture, state, belt, random)) {
      const next = candidate.result.state
      const score = homeCount(picture, next.gems) - next.belt.length * caution + random() * noise
      if (score <= bestScore) continue
      best = candidate
      bestScore = score
    }
    if (!best) return null
    touches.push(best.cell)
    state = best.result.state
  }
  return touches
}

/** The shortest win found in a few greedy attempts. Null proves nothing: a win may exist that was not found. */
export const solve = (picture: Picture, start: GameState, belt: Belt, random: Random, attempts = 8): number[] | null => {
  let best: number[] | null = null
  for (let index = 0; index < attempts; index++) {
    const limit: number = best ? best.length - 1 : picture.backings.length
    best = attempt(picture, start, belt, random, (index % 3) / 2, index === 0 ? 0 : 6, limit) ?? best
  }
  return best
}
