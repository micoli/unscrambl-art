import type { Picture } from '../rules/level.ts'
import type { ZoneMap } from '../rules/zones.ts'
import type { Box } from './geometry.ts'

/** Labels every cell with its part of a zone: a zone joined by the corners looks like several. */
const partsOf = ({ width }: Picture, zoneOf: readonly number[]) => {
  const partOf = new Array<number>(zoneOf.length).fill(-1)
  let parts = 0
  zoneOf.forEach((zone, start) => {
    if (partOf[start] !== -1) return
    const reached = [start]
    partOf[start] = parts
    for (const cell of reached) {
      const column = cell % width
      const around = [column > 0 ? cell - 1 : -1, column < width - 1 ? cell + 1 : -1, cell - width, cell + width]
      for (const other of around) {
        if (zoneOf[other] !== zone || partOf[other] !== -1) continue
        partOf[other] = parts
        reached.push(other)
      }
    }
    parts++
  })
  return { partOf, parts }
}

/** Where the labels of each zone go: the largest square of cells inside each of its parts, the largest first. Counted in cells. */
export const zoneRooms = (picture: Picture, { zones, zoneOf }: ZoneMap): Box[][] => {
  const { width } = picture
  const { partOf, parts } = partsOf(picture, zoneOf)
  const rooms = Array.from({ length: parts }, (): Box => ({ x: 0, y: 0, width: 0, height: 0 }))
  const sides = new Array<number>(zoneOf.length)
  partOf.forEach((part, cell) => {
    const column = cell % width
    const row = Math.floor(cell / width)
    const before = [cell - 1, cell - width, cell - width - 1]
    const inside = column > 0 && row > 0 && before.every((other) => partOf[other] === part)
    const side = inside ? 1 + Math.min(...before.map((other) => sides[other]!)) : 1
    sides[cell] = side
    if (side > rooms[part]!.width) rooms[part] = { x: column - side + 1, y: row - side + 1, width: side, height: side }
  })
  return zones.map(({ cells }) =>
    [...new Set(cells.map((cell) => partOf[cell]!))].map((part) => rooms[part]!).sort((a, b) => b.width - a.width),
  )
}
