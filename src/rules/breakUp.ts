import { groupAt } from './game.ts'
import type { Picture } from './level.ts'
import type { Random } from './random.ts'

const TRIES = 300
/** Tries that must not put any gem home, before allowing it for want of a better exchange. */
const STRICT_TRIES = 100

const largestGroup = (picture: Picture, gems: readonly number[]) => {
  const seen = new Set<number>()
  let largest: number[] = []
  gems.forEach((_, cell) => {
    if (seen.has(cell)) return
    const group = groupAt(picture, gems, cell)
    for (const member of group) seen.add(member)
    if (group.length > largest.length) largest = group
  })
  return largest
}

/** A cell near the middle of the group, so that a line through it leaves two halves. */
const middleOf = (picture: Picture, group: readonly number[], across: boolean, random: Random) => {
  const rank = (cell: number) => (across ? Math.floor(cell / picture.width) : cell % picture.width)
  const sorted = [...group].sort((a, b) => rank(a) - rank(b))
  return sorted[Math.floor(sorted.length * (0.35 + random() * 0.3))]!
}

/** The straight line of the group that goes through one of its cells. */
const lineThrough = (picture: Picture, group: ReadonlySet<number>, cell: number, across: boolean) => {
  const step = across ? 1 : picture.width
  const sameRow = (other: number) => !across || Math.floor(other / picture.width) === Math.floor(cell / picture.width)
  let first = cell
  while (group.has(first - step) && sameRow(first - step)) first -= step
  const line = []
  for (let at = first; group.has(at) && sameRow(at); at += step) line.push(at)
  return line
}

/** Cuts the groups that reach the limit by exchanging lines of their gems with others. Null when it cannot. */
export const breakUp = (picture: Picture, scramble: readonly number[], limit: number, random: Random): number[] | null => {
  const { backings } = picture
  const gems = [...scramble]
  for (let index = 0; index < TRIES; index++) {
    const group = largestGroup(picture, gems)
    if (group.length < limit) return gems
    const colour = gems[group[0]!]!
    const across = random() < 0.5
    const line = lineThrough(picture, new Set(group), middleOf(picture, group, across, random), across)
    const strict = index < STRICT_TRIES
    let from = Math.floor(random() * gems.length)
    for (const cell of line) {
      for (let walked = 0; walked < gems.length; walked++, from = (from + 1) % gems.length) {
        const other = gems[from]!
        if (other === colour || other === backings[from]) continue
        if (strict && (other === backings[cell] || colour === backings[from])) continue
        gems[cell] = other
        gems[from] = colour
        break
      }
    }
  }
  return null
}
