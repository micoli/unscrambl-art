import type { Picture } from './level.ts'
import { regions } from './regions.ts'

export interface Zone {
  colour: number
  cells: readonly number[]
}

export interface ZoneMap {
  zones: readonly Zone[]
  /** The zone of every cell. */
  zoneOf: readonly number[]
  /** The zones sharing a side with each zone. Touching by a corner does not count. */
  beside: readonly (readonly number[])[]
}

export const zonesOf = (picture: Picture): ZoneMap => {
  const { width, backings } = picture
  const zones = regions(picture, backings).map((cells) => ({ colour: backings[cells[0]!]!, cells }))
  const zoneOf = new Array<number>(backings.length)
  zones.forEach(({ cells }, zone) => {
    for (const cell of cells) zoneOf[cell] = zone
  })

  const beside = zones.map(() => new Set<number>())
  const join = (cell: number, other: number) => {
    const [one, two] = [zoneOf[cell]!, zoneOf[other]!]
    if (one === two) return
    beside[one]!.add(two)
    beside[two]!.add(one)
  }
  for (let cell = 0; cell < backings.length; cell++) {
    if ((cell + 1) % width !== 0) join(cell, cell + 1)
    if (cell + width < backings.length) join(cell, cell + width)
  }
  return { zones, zoneOf, beside: beside.map((around) => [...around]) }
}
