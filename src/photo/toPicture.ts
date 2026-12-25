import type { Picture } from '../rules/level.ts'
import { type Grid, regions } from '../rules/regions.ts'
import { distinct } from './distinct.ts'
import { gap, type Lab, toHex, toLab } from './oklab.ts'
import { nearest, paletteOf } from './palette.ts'

/** Pixels sampled along each side of a cell. */
export const SAMPLES = 4

const VIVIDNESS = 1.2
/** Lifts every colour a little, towards the pastel look of the game. */
const LIFT = 0.14
/** The lightness that the darkest and lightest areas of a photo are stretched to. */
const DARK = 0.38
const LIGHT = 0.95
/** Keeps an even photo from being torn into its own noise. */
const STRONGEST_STRETCH = 1.7
/** From this chroma on, a colour keeps its lightness, since a lighter orange would turn pink. */
const VIVID = 0.18
/** Share of the cells left out at both ends, so that a glint does not decide for the whole photo. */
const OUTLIERS = 0.03
/** A lone cell that differs this much is a detail, such as an eye, and not noise. */
const DETAIL_GAP = 0.3

export interface Pixels {
  data: Uint8ClampedArray
  /** Both sides, in pixels: the cells of a side times SAMPLES. */
  side: number
}

const cellColours = ({ data, side }: Pixels): Lab[] => {
  const cells = side / SAMPLES
  return Array.from({ length: cells * cells }, (_, cell) => {
    const left = (cell % cells) * SAMPLES
    const top = Math.floor(cell / cells) * SAMPLES
    const sum: [number, number, number] = [0, 0, 0]
    for (let y = top; y < top + SAMPLES; y++) {
      for (let x = left; x < left + SAMPLES; x++) {
        const at = (y * side + x) * 4
        const colour = toLab(data[at]!, data[at + 1]!, data[at + 2]!)
        sum[0] += colour[0]
        sum[1] += colour[1]
        sum[2] += colour[2]
      }
    }
    const count = SAMPLES * SAMPLES
    return [LIFT + (sum[0] / count) * (1 - LIFT), (sum[1] / count) * VIVIDNESS, (sum[2] / count) * VIVIDNESS]
  })
}

/** Uses the whole range of lightness, whatever the light the photo was taken in. */
const stretched = (colours: readonly Lab[]): Lab[] => {
  const sorted = colours.map(([lightness]) => lightness).sort((a, b) => a - b)
  const edge = Math.floor(sorted.length * OUTLIERS)
  const darkest = sorted[edge]!
  const lightest = sorted.at(-1 - edge)!
  const stretch = Math.min(STRONGEST_STRETCH, (LIGHT - DARK) / Math.max(0.001, lightest - darkest))
  const middle = (darkest + lightest) / 2
  const room = ((lightest - darkest) * stretch) / 2
  const target = Math.min(LIGHT - room, Math.max(DARK + room, middle))
  return colours.map(([lightness, greenRed, blueYellow]) => {
    const dullness = Math.max(0, 1 - Math.hypot(greenRed, blueYellow) / VIVID)
    const wanted = Math.min(1, Math.max(0, target + (lightness - middle) * stretch))
    return [lightness + (wanted - lightness) * dullness, greenRed, blueYellow]
  })
}

const neighbours = ({ width, height }: Grid, cell: number) => {
  const column = cell % width
  return [
    ...(column > 0 ? [cell - 1] : []),
    ...(column < width - 1 ? [cell + 1] : []),
    ...(cell >= width ? [cell - width] : []),
    ...(cell < width * (height - 1) ? [cell + width] : []),
  ]
}

const mostCommon = (colours: readonly number[]) => {
  const count = (colour: number) => colours.filter((other) => other === colour).length
  return colours.reduce((best, colour) => (count(colour) > count(best) ? colour : best))
}

/** Lone cells would each cost a touch without adding anything to the picture. */
const withoutSpecks = (grid: Grid, backings: readonly number[], palette: readonly Lab[]) => {
  const clean = [...backings]
  for (const region of regions(grid, backings)) {
    if (region.length > 1) continue
    const cell = region[0]!
    const around = mostCommon(neighbours(grid, cell).map((other) => clean[other]!))
    if (gap(palette[around]!, palette[clean[cell]!]!) < DETAIL_GAP) clean[cell] = around
  }
  return clean
}

/** Null when there is a single colour, since there is nothing to scramble. */
export const pictureOf = (grid: Grid, cells: readonly Lab[], palette: readonly Lab[], adjust = distinct): Picture | null => {
  const backings = withoutSpecks(
    grid,
    cells.map((colour) => nearest(palette, colour)),
    palette,
  )
  const used = [...new Set(backings)]
  if (used.length < 2) return null
  const shown = adjust(used.map((index) => palette[index]!))
  return { width: grid.width, height: grid.height, palette: shown.map(toHex), backings: backings.map((index) => used.indexOf(index)) }
}

export const toPicture = (pixels: Pixels, colours: number): Picture | null => {
  const size = pixels.side / SAMPLES
  const cells = stretched(cellColours(pixels))
  return pictureOf({ width: size, height: size }, cells, paletteOf(cells, colours))
}
