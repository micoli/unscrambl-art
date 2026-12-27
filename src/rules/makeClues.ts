import { isDeducible } from './deduction.ts'
import type { Picture } from './level.ts'
import type { Random } from './random.ts'
import { type ZoneMap, zonesOf } from './zones.ts'

/** With fewer zones to deduce, a picture is not worth a mystery. */
export const LEAST_TO_DEDUCE = 4
const TRIES = 5

/** Takes clues away one by one, in the given order, as long as the rest can be deduced. */
const cluesFrom = (map: ZoneMap, order: readonly number[], enough = Number.POSITIVE_INFINITY) => {
  const clued = map.zones.map(() => true)
  let toDeduce = 0
  for (const zone of order) {
    if (toDeduce >= enough) break
    clued[zone] = false
    if (isDeducible(map, clued)) toDeduce++
    else clued[zone] = true
  }
  return { clues: [...clued.keys()].filter((zone) => clued[zone]), toDeduce }
}

const largestFirst = ({ zones }: ZoneMap) => [...zones.keys()].sort((a, b) => zones[b]!.cells.length - zones[a]!.cells.length)

/** Single cells come last, so that they stay clues: they are hard to touch, and too small to tell their size. */
const drawn = ({ zones }: ZoneMap, random: Random) => {
  const rank = zones.map(({ cells }) => random() + (cells.length === 1 ? 1 : 0))
  return [...zones.keys()].sort((a, b) => rank[a]! - rank[b]!)
}

const suited = new WeakMap<Picture, boolean>()

export const suitsMystery = (picture: Picture) => {
  const known = suited.get(picture)
  if (known !== undefined) return known
  const map = zonesOf(picture)
  const suits = cluesFrom(map, largestFirst(map), LEAST_TO_DEDUCE).toDeduce >= LEAST_TO_DEDUCE
  suited.set(picture, suits)
  return suits
}

/** The zones to give away so that all the others can be deduced: none of them could be spared. */
export const makeClues = (picture: Picture, random: Random): number[] => {
  const map = zonesOf(picture)
  for (let index = 0; index < TRIES; index++) {
    const { clues, toDeduce } = cluesFrom(map, drawn(map, random))
    if (toDeduce >= LEAST_TO_DEDUCE) return clues
  }
  return cluesFrom(map, largestFirst(map)).clues
}
