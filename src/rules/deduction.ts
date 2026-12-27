import type { ZoneMap } from './zones.ts'

export interface Step {
  zone: number
  colour: number
}

/** The zones whose colour can be told now, without a guess, from the coloured ones and from what the pots hold. */
export const certainSteps = ({ zones, beside }: ZoneMap, coloured: readonly boolean[]): Step[] => {
  const pots: number[] = []
  zones.forEach(({ colour, cells }, zone) => {
    pots[colour] ??= 0
    if (!coloured[zone]) pots[colour] += cells.length
  })

  const steps: Step[] = []
  const places = pots.map(() => ({ zones: [] as number[], cells: 0 }))
  zones.forEach(({ cells }, zone) => {
    if (coloured[zone]) return
    const taken = new Set(beside[zone]!.filter((other) => coloured[other]).map((other) => zones[other]!.colour))
    const possible = [...pots.keys()].filter((colour) => pots[colour]! >= cells.length && !taken.has(colour))
    if (possible.length === 1) steps.push({ zone, colour: possible[0]! })
    for (const colour of possible) {
      places[colour]!.zones.push(zone)
      places[colour]!.cells += cells.length
    }
  })
  places.forEach((place, colour) => {
    if (place.cells === pots[colour]) steps.push(...place.zones.map((zone) => ({ zone, colour })))
  })
  return steps
}

export const isDeducible = (map: ZoneMap, start: readonly boolean[]) => {
  const coloured = [...start]
  while (coloured.includes(false)) {
    const steps = certainSteps(map, coloured)
    if (steps.length === 0) return false
    for (const { zone } of steps) coloured[zone] = true
  }
  return true
}
