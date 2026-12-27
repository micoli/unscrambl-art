import { describe, expect, it } from 'vitest'
import { ALBUMS } from '../pictures/album.ts'
import { heart } from '../pictures/testing/heart.ts'
import { type Colouring, colouredZones, fill, giveAway, isFinished, potsOf, slipCount, startColouring, zoneToFind } from './colouring.ts'
import { certainSteps, isDeducible } from './deduction.ts'
import type { Picture } from './level.ts'
import { LEAST_TO_DEDUCE, makeClues, suitsMystery } from './makeClues.ts'
import { seededRandom } from './random.ts'
import { zonesOf } from './zones.ts'

const picture = (width: number, ...backings: number[]): Picture => ({
  width,
  height: backings.length / width,
  palette: ['#ff0000', '#00ff00', '#0000ff'],
  backings,
})

describe('zones', () => {
  it('join by the corners, but are side by side only along an edge', () => {
    const { zones, beside } = zonesOf(picture(3, 0, 1, 1, 2, 0, 1, 2, 2, 0))
    expect(zones.map(({ cells }) => cells)).toEqual([
      [0, 4, 8],
      [1, 2, 5],
      [3, 6, 7],
    ])
    expect(beside).toEqual([[1, 2], [0], [0]])
  })
})

describe('guided colouring', () => {
  const start = startColouring('guided', picture(4, 0, 0, 1, 2))

  it('fills a whole zone with its colour and refuses any other for free', () => {
    const refused = fill(start, 0, 1)!
    expect(refused).toEqual({ colouring: start, refusal: 'guided' })
    const { colouring } = fill(start, 0, 0)!
    expect(potsOf(start)).toEqual([2, 1, 1])
    expect(potsOf(colouring)).toEqual([0, 1, 1])
    expect(fill(colouring, 0, 0)).toBeNull()
  })

  it('is finished once every zone has its colour', () => {
    const end = [0, 1, 2].reduce((now, zone) => fill(now, zone, zone)!.colouring, start)
    expect(isFinished(end)).toBe(true)
    expect(zoneToFind(end, 0)).toBeNull()
  })
})

describe('mystery colouring', () => {
  // Colours 0 1 2 0 1, the first zone being given; the last two hold one cell each.
  const start = startColouring('mystery', picture(6, 0, 1, 1, 2, 0, 1), [0])

  it('tells what could be seen from a true mistake', () => {
    expect(fill(start, 1, 0)!.refusal).toBe('beside')
    expect(fill(start, 1, 2)!.refusal).toBe('pot')
    expect(slipCount(fill(start, 1, 0)!.colouring)).toBe(0)
    expect(fill(start, 4, 2)!.refusal).toBe('mistake')
  })

  it('counts the same mistake once', () => {
    const once = fill(start, 4, 2)!.colouring
    expect(slipCount(once)).toBe(1)
    expect(slipCount(fill(once, 4, 2)!.colouring)).toBe(1)
    expect(slipCount(fill(once, 4, 0)!.colouring)).toBe(2)
  })

  it('can always be finished with hints, whatever the player did before', () => {
    const { picture } = ALBUMS.classic[20]!
    let now: Colouring = startColouring('mystery', picture, makeClues(picture, seededRandom(3)))
    now = fill(now, colouredZones(now).lastIndexOf(false), now.map.zones[colouredZones(now).lastIndexOf(false)]!.colour)!.colouring
    while (!isFinished(now)) now = giveAway(now)!.colouring
    expect(potsOf(now).every((pot) => pot === 0)).toBe(true)
  })
})

describe('clues', () => {
  it('leave certain steps only, all of them true', () => {
    for (const { id, picture } of [...ALBUMS.classic, ...ALBUMS.large]) {
      const map = zonesOf(picture)
      const clues = new Set(makeClues(picture, seededRandom(1)))
      const coloured = map.zones.map((_, zone) => clues.has(zone))
      expect(map.zones.length - clues.size, id).toBeGreaterThanOrEqual(LEAST_TO_DEDUCE)
      expect(suitsMystery(picture), id).toBe(true)
      while (coloured.includes(false)) {
        const steps = certainSteps(map, coloured)
        expect(steps.length, id).toBeGreaterThan(0)
        for (const { zone, colour } of steps) {
          expect(colour, id).toBe(map.zones[zone]!.colour)
          coloured[zone] = true
        }
      }
    }
  })

  it('cannot be spared', () => {
    const map = zonesOf(heart)
    const clues = makeClues(heart, seededRandom(1))
    for (const spared of clues) {
      const coloured = map.zones.map((_, zone) => zone !== spared && clues.includes(zone))
      expect(isDeducible(map, coloured)).toBe(false)
    }
  })

  it('are not made for a picture with too little to deduce', () => {
    expect(suitsMystery(picture(3, 0, 1, 2))).toBe(false)
  })
})
