import { certainSteps, type Step } from './deduction.ts'
import type { Picture } from './level.ts'
import { type ZoneMap, zonesOf } from './zones.ts'

export const VARIANTS = ['guided', 'mystery'] as const
export type Variant = (typeof VARIANTS)[number]

export interface Colouring {
  variant: Variant
  picture: Picture
  map: ZoneMap
  /** The zones already coloured at the start; a guided colouring has none. */
  clues: readonly number[]
  /** The zones coloured since, in order. */
  filled: readonly number[]
  hints: number
  mistakes: readonly Step[]
}

/** Why a zone refuses a colour. Only a mistake counts: the others could be seen, or are free when guided. */
export type Refusal = 'guided' | 'beside' | 'pot' | 'mistake'

export interface FillResult {
  colouring: Colouring
  refusal: Refusal | null
}

export const startColouring = (variant: Variant, picture: Picture, clues: readonly number[] = []): Colouring => ({
  variant,
  picture,
  map: zonesOf(picture),
  clues,
  filled: [],
  hints: 0,
  mistakes: [],
})

export const restartColouring = (colouring: Colouring): Colouring => ({ ...colouring, filled: [], hints: 0, mistakes: [] })

export const colouredZones = ({ map, clues, filled }: Colouring): boolean[] => {
  const coloured = map.zones.map(() => false)
  for (const zone of clues) coloured[zone] = true
  for (const zone of filled) coloured[zone] = true
  return coloured
}

export const isFinished = ({ map, clues, filled }: Colouring) => clues.length + filled.length === map.zones.length
export const isBegun = ({ filled, mistakes }: Colouring) => filled.length + mistakes.length > 0
/** What costs stars. */
export const slipCount = ({ hints, mistakes }: Colouring) => hints + mistakes.length

/** How many cells of each colour are still to be filled. */
export const potsOf = (colouring: Colouring): number[] => {
  const coloured = colouredZones(colouring)
  const pots = colouring.picture.palette.map(() => 0)
  colouring.map.zones.forEach(({ colour, cells }, zone) => {
    if (!coloured[zone]) pots[colour]! += cells.length
  })
  return pots
}

const refusalOf = (colouring: Colouring, zone: number, colour: number): Refusal | null => {
  const { zones, beside } = colouring.map
  if (zones[zone]!.colour === colour) return null
  if (colouring.variant === 'guided') return 'guided'
  const coloured = colouredZones(colouring)
  if (beside[zone]!.some((other) => coloured[other] && zones[other]!.colour === colour)) return 'beside'
  return potsOf(colouring)[colour]! < zones[zone]!.cells.length ? 'pot' : 'mistake'
}

const withMistake = (colouring: Colouring, mistake: Step): Colouring => {
  const known = colouring.mistakes.some(({ zone, colour }) => zone === mistake.zone && colour === mistake.colour)
  return known ? colouring : { ...colouring, mistakes: [...colouring.mistakes, mistake] }
}

/** Null when the zone already has its colour. */
export const fill = (colouring: Colouring, zone: number, colour: number): FillResult | null => {
  if (colouredZones(colouring)[zone]) return null
  const refusal = refusalOf(colouring, zone, colour)
  if (refusal === null) return { colouring: { ...colouring, filled: [...colouring.filled, zone] }, refusal }
  return { colouring: refusal === 'mistake' ? withMistake(colouring, { zone, colour }) : colouring, refusal }
}

/** Colours a zone that could be deduced. */
export const giveAway = (colouring: Colouring): { colouring: Colouring; zone: number } | null => {
  const step = certainSteps(colouring.map, colouredZones(colouring))[0]
  if (!step) return null
  return { colouring: { ...colouring, filled: [...colouring.filled, step.zone], hints: colouring.hints + 1 }, zone: step.zone }
}

/** The smallest zone left to fill with a colour, since it is the hardest to find. */
export const zoneToFind = (colouring: Colouring, colour: number): number | null => {
  const { zones } = colouring.map
  const coloured = colouredZones(colouring)
  const left = [...zones.keys()].filter((zone) => !coloured[zone] && zones[zone]!.colour === colour)
  if (left.length === 0) return null
  return left.reduce((best, zone) => (zones[zone]!.cells.length < zones[best]!.cells.length ? zone : best))
}
