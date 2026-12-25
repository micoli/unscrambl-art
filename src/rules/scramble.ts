import type { Picture } from './level.ts'
import type { Random } from './random.ts'
import { regions } from './regions.ts'

const largestShare = (backings: readonly number[]) => {
  const counts = new Map<number, number>()
  for (const colour of backings) counts.set(colour, (counts.get(colour) ?? 0) + 1)
  return Math.max(...counts.values())
}

const shuffled = <T>(items: readonly T[], random: Random): T[] => {
  const result = [...items]
  for (let last = result.length - 1; last > 0; last--) {
    const other = Math.floor(random() * (last + 1))
    ;[result[last], result[other]] = [result[other]!, result[last]!]
  }
  return result
}

const LARGEST_PATCH = 24
/** Large pictures get larger patches, or they would take hundreds of touches. */
const PATCH_SHARE = 1 / 18

/** Cuts the gems into patches of one colour, and spreads each colour evenly among the others. */
const patchwork = (gems: readonly number[], largest: number, random: Random): number[] => {
  const byColour = Map.groupBy(gems, (colour) => colour)
  return [...byColour.values()]
    .flatMap((same) => {
      const count = Math.ceil(same.length / largest)
      const size = Math.ceil(same.length / count)
      const phase = random()
      return Array.from({ length: count }, (_, index) => ({
        patch: same.slice(index * size, (index + 1) * size),
        rank: (index + phase) / count,
      }))
    })
    .sort((a, b) => a.rank - b.rank)
    .flatMap(({ patch }) => patch)
}

/**
 * Exchanges colours region by region, so that the picture stays guessable and groups stay large.
 * Shifting the cells sorted by colour by at least the largest share leaves no gem home, unless one colour fills over half the picture.
 */
export const scramble = (picture: Picture, random: Random): number[] => {
  const { backings } = picture
  const colours = shuffled([...new Set(backings)], random)
  const areas = shuffled(regions(picture, backings), random)
  const order = colours.flatMap((colour) => areas.filter((area) => backings[area[0]!] === colour)).flat()

  const share = largestShare(backings)
  const least = Math.min(share, order.length - share)
  const most = Math.max(share, order.length - share)
  const shift = least + Math.floor(random() * (most - least + 1))

  const shifted = order.map((_, index) => backings[order[(index + shift) % order.length]!]!)
  const gems = new Array<number>(order.length)
  const largest = Math.max(LARGEST_PATCH, order.length * PATCH_SHARE)
  let start = 0
  for (const colour of colours) {
    const cells = order.slice(start, start + backings.filter((backing) => backing === colour).length)
    const patches = patchwork(shifted.slice(start, start + cells.length), largest, random)
    cells.forEach((cell, index) => {
      gems[cell] = patches[index]!
    })
    start += cells.length
  }
  return gems
}
