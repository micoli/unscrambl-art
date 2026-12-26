import type { Picture } from './level.ts'
import { spread } from './regions.ts'

export const EMPTY = -1

export interface GameState {
  gems: readonly number[]
  /** Colours of the gems on the belt, oldest first. */
  belt: readonly number[]
}

export interface Belt {
  capacity: number
  handful: number
}

const HANDFUL_SHARE = 1 / 4

export const beltOf = (capacity: number): Belt => ({ capacity, handful: Math.ceil(capacity * HANDFUL_SHARE) })

export interface Placement {
  cell: number
  colour: number
}

export interface TouchResult {
  state: GameState
  lifted: readonly number[]
  placed: readonly Placement[]
}

export const isHome = (picture: Picture, gems: readonly number[], cell: number) => gems[cell] === picture.backings[cell]

export const isLiftable = (picture: Picture, gems: readonly number[], cell: number) =>
  gems[cell] !== undefined && gems[cell] !== EMPTY && !isHome(picture, gems, cell)

export const groupAt = (picture: Picture, gems: readonly number[], cell: number): number[] => {
  if (!isLiftable(picture, gems, cell)) return []
  return spread(picture, cell, (other) => gems[other] === gems[cell] && !isHome(picture, gems, other))
}

export const homeCount = (picture: Picture, gems: readonly number[]) =>
  gems.reduce((count, gem, cell) => count + (gem === picture.backings[cell] ? 1 : 0), 0)

export const isWon = (picture: Picture, state: GameState) => state.gems.every((gem, cell) => gem === picture.backings[cell])

/** Placements always run to their end, so a full belt means that none of its gems has a cell to go to. */
export const isStuck = (picture: Picture, state: GameState, capacity: number) => state.belt.length >= capacity && !isWon(picture, state)

export const touch = (picture: Picture, state: GameState, { capacity, handful }: Belt, cell: number): TouchResult | null => {
  const lifted = groupAt(picture, state.gems, cell).slice(0, Math.min(handful, capacity - state.belt.length))
  if (lifted.length === 0) return null

  const gems = [...state.gems]
  const loaded = [...state.belt]
  for (const from of lifted) {
    loaded.push(gems[from]!)
    gems[from] = EMPTY
  }

  const vacant = new Map<number, number[]>()
  for (let at = gems.length - 1; at >= 0; at--) {
    if (gems[at] !== EMPTY) continue
    const colour = picture.backings[at]!
    const cells = vacant.get(colour)
    if (cells) cells.push(at)
    else vacant.set(colour, [at])
  }

  const placed: Placement[] = []
  const belt = loaded.filter((colour) => {
    const target = vacant.get(colour)?.pop()
    if (target === undefined) return true
    gems[target] = colour
    placed.push({ cell: target, colour })
    return false
  })
  return { state: { gems, belt }, lifted, placed }
}
