import { type Belt, EMPTY, type GameState, homeCount, isHome, isWon, touch } from './game.ts'
import type { Picture } from './level.ts'
import type { Random } from './random.ts'
import { regions, spread } from './regions.ts'

interface Candidate {
  cell: number
  home: number
  belt: number
}

const countColours = (picture: Picture, colours: readonly number[]) => {
  const counts = picture.palette.map(() => 0)
  for (const colour of colours) counts[colour]!++
  return counts
}

/** Foresees what each touch leads to by counting colours, since playing them all on the grid is far slower. */
const candidates = (picture: Picture, state: GameState, belt: Belt, random: Random): Candidate[] => {
  const room = Math.min(belt.handful, belt.capacity - state.belt.length)
  if (room <= 0) return []

  const { backings } = picture
  const liftable = state.gems.map((gem, cell) => (isHome(picture, state.gems, cell) ? EMPTY : gem))
  const home = homeCount(picture, state.gems)
  const carried = countColours(picture, state.belt)
  const vacant = countColours(
    picture,
    backings.filter((_, cell) => state.gems[cell] === EMPTY),
  )

  const foresee = (cell: number, lifted: readonly number[]): Candidate => {
    const loaded = [...carried]
    const free = [...vacant]
    for (const from of lifted) {
      loaded[state.gems[from]!]!++
      free[backings[from]!]!++
    }
    const placed = loaded.reduce((sum, count, colour) => sum + Math.min(count, free[colour]!), 0)
    return { cell, home: home + placed, belt: state.belt.length + lifted.length - placed }
  }

  return regions(picture, liftable).flatMap((group) => {
    const starts = group.length <= room ? [group[0]!] : [group[0]!, group.at(-1)!, group[Math.floor(random() * group.length)]!]
    return [...new Set(starts)].flatMap((cell) => {
      const nearest = cell === group[0] ? group : spread(picture, cell, (other) => liftable[other] === liftable[cell], room)
      const candidate = foresee(cell, nearest.slice(0, room))
      const stuck = candidate.belt >= belt.capacity && candidate.home < backings.length
      return stuck ? [] : [candidate]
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
      const score = candidate.home - candidate.belt * caution + random() * noise
      if (score <= bestScore) continue
      best = candidate
      bestScore = score
    }
    if (!best) return null
    touches.push(best.cell)
    state = touch(picture, state, belt, best.cell)!.state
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
