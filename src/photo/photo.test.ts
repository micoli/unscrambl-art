import { describe, expect, it } from 'vitest'
import { seededRandom } from '../rules/random.ts'
import { centredCrop, panCrop, zoomCrop } from './crop.ts'
import { gap, toHex, toLab } from './oklab.ts'
import { type Pixels, SAMPLES, toPicture } from './toPicture.ts'

/** Half as much again as the closest shades that used to be confused, around 0.09. */
const EASY_GAP = 0.135

type Paint = (x: number, y: number) => readonly [number, number, number]

const paint = (cells: number, colourAt: Paint): Pixels => {
  const side = cells * SAMPLES
  const data = new Uint8ClampedArray(side * side * 4)
  for (let at = 0; at < side * side; at++) data.set([...colourAt((at % side) / side, Math.floor(at / side) / side), 255], at * 4)
  return { data, side }
}

const labOf = (hex: string) => {
  const channel = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16)
  return toLab(channel(1), channel(3), channel(5))
}

describe('toPicture', () => {
  it('keeps the areas of a simple photo', () => {
    const picture = toPicture(
      paint(12, (x) => (x < 0.5 ? [250, 120, 160] : [90, 170, 240])),
      6,
    )!
    expect(picture.palette).toHaveLength(2)
    expect(picture.backings.slice(0, 12)).toEqual([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1])
  })

  it.each([3, 5, 8])('keeps %i colours at most, all easy to tell apart', (wanted) => {
    const random = seededRandom(wanted)
    const picture = toPicture(
      paint(28, (x, y) => [255 * x, 255 * y, 128 + 60 * random()]),
      wanted,
    )!
    expect(picture.palette.length).toBeLessThanOrEqual(wanted)
    const colours = picture.palette.map(labOf)
    for (const [index, a] of colours.entries()) {
      for (const b of colours.slice(index + 1)) expect(gap(a, b)).toBeGreaterThan(EASY_GAP)
    }
  })

  it('keeps a small vivid detail in a photo of many greys', () => {
    const picture = toPicture(
      paint(18, (x, y) => (x > 0.4 && x < 0.56 && y > 0.4 && y < 0.56 ? [250, 200, 40] : [230 * x, 230 * x, 230 * x])),
      5,
    )!
    const vividness = (hex: string) => Math.hypot(labOf(hex)[1], labOf(hex)[2])
    expect(Math.max(...picture.palette.map(vividness))).toBeGreaterThan(0.12)
  })

  it('tells apart the shades of a grey photo', () => {
    const picture = toPicture(
      paint(18, (x) => [90 + 80 * x, 90 + 80 * x, 90 + 80 * x]),
      5,
    )!
    expect(picture.palette.length).toBeGreaterThanOrEqual(3)
    const colours = picture.palette.map(labOf)
    for (const [index, a] of colours.entries()) for (const b of colours.slice(index + 1)) expect(gap(a, b)).toBeGreaterThan(EASY_GAP)
  })

  it('refuses a photo of a single colour', () => {
    expect(
      toPicture(
        paint(12, () => [200, 200, 200]),
        5,
      ),
    ).toBeNull()
  })
})

it('converts colours back and forth', () => {
  expect(toHex(toLab(0xff, 0x9e, 0xc4))).toBe('#ff9ec4')
})

describe('crop', () => {
  const photo = { width: 400, height: 300 }

  it('starts on the largest centred square', () => {
    expect(centredCrop(photo)).toEqual({ x: 50, y: 0, side: 300 })
  })

  it('never leaves the photo', () => {
    expect(panCrop(photo, centredCrop(photo), 5, 5)).toEqual({ x: 0, y: 0, side: 300 })
    expect(zoomCrop(photo, centredCrop(photo), 0.1, 0.5, 0.5).side).toBe(300)
  })

  it('zooms around the finger', () => {
    expect(zoomCrop(photo, centredCrop(photo), 2, 0.5, 0.5)).toEqual({ x: 125, y: 75, side: 150 })
  })
})
