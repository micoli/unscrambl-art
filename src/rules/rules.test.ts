import { describe, expect, it } from 'vitest'
import { kitten } from '../pictures/testing/kitten.ts'
import { beltOf, type GameState, groupAt, isStuck, isWon, touch } from './game.ts'
import type { Picture } from './level.ts'
import { makeLevel, proves } from './makeLevel.ts'
import { seededRandom } from './random.ts'
import { scramble } from './scramble.ts'
import { EXTRA_ROOM, extendBelt, hint, play, rewind, startSession, stuck, won } from './session.ts'

const GENTLE = { capacity: 60 }

const row = (...backings: number[]): Picture => ({ width: backings.length, height: 1, palette: ['a', 'b', 'c'], backings })

const tally = (colours: readonly number[]) => [...colours].sort((a, b) => a - b).join()

describe('touch', () => {
  it('lifts the whole group and keeps it on the belt while no cell calls for it', () => {
    const picture = row(0, 0, 1, 1)
    const result = touch(picture, { gems: [1, 1, 0, 0], belt: [] }, { capacity: 10, handful: 10 }, 0)
    expect(result?.lifted).toEqual([0, 1])
    expect(result?.state).toEqual({ gems: [-1, -1, 0, 0], belt: [1, 1] })
  })

  it('sends gems to the empty cells of their colour', () => {
    const picture = row(0, 0, 1, 1)
    const result = touch(picture, { gems: [-1, -1, 0, 0], belt: [1, 1] }, { capacity: 10, handful: 10 }, 2)
    expect(result?.state).toEqual({ gems: [0, 0, 1, 1], belt: [] })
    expect(isWon(picture, result!.state)).toBe(true)
  })

  it('lifts only what the belt has room for, nearest first', () => {
    const picture = row(0, 0, 0, 1, 1, 1)
    const result = touch(picture, { gems: [1, 1, 1, 0, 0, 0], belt: [] }, { capacity: 2, handful: 2 }, 2)
    expect(result?.lifted).toEqual([2, 1])
    expect(isStuck(picture, result!.state, 2)).toBe(true)
  })

  it('lifts a handful at most, nearest first', () => {
    const picture = row(0, 0, 0, 0, 0, 1, 1, 1, 1, 1)
    const result = touch(picture, { gems: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0], belt: [] }, { capacity: 10, handful: 3 }, 2)
    expect(result?.lifted).toEqual([2, 1, 3])
  })

  it('never lifts a gem that is home, nor crosses it', () => {
    const picture = row(0, 1, 0)
    const state: GameState = { gems: [1, 1, 1], belt: [] }
    expect(touch(picture, state, beltOf(10), 1)).toBeNull()
    expect(groupAt(picture, state.gems, 0)).toEqual([0])
  })
})

describe('levels', () => {
  it('keeps the gems of the picture and leaves none home', () => {
    for (let seed = 0; seed < 30; seed++) {
      const gems = scramble(kitten, seededRandom(seed))
      expect(tally(gems)).toBe(tally(kitten.backings))
      expect(gems.some((gem, cell) => gem === kitten.backings[cell])).toBe(false)
    }
  })

  it('are proved with the wanted belt', () => {
    for (let seed = 0; seed < 20; seed++) {
      const level = makeLevel(kitten, GENTLE, seededRandom(seed))
      expect(level.capacity).toBe(60)
      expect(proves(level)).toBe(true)
    }
  })

  it('need no larger belt when one colour fills most of the picture', () => {
    const backings = Array.from({ length: 28 * 28 }, (_, cell) => (cell % 28 < 16 ? 0 : 1))
    const level = makeLevel({ width: 28, height: 28, palette: ['a', 'b'], backings }, GENTLE, seededRandom(1))
    expect(level.capacity).toBe(60)
    expect(tally(level.scramble)).toBe(tally(backings))
    expect(proves(level)).toBe(true)
  })

  it('get a larger belt when the wanted one cannot do', () => {
    const level = makeLevel(row(0, 0, 1, 1), { capacity: 1 }, seededRandom(1))
    expect(level.capacity).toBeGreaterThan(1)
    expect(proves(level)).toBe(true)
  })
})

describe('session', () => {
  it('lifts no more at once when the belt is extended', () => {
    const start = startSession(makeLevel(kitten, GENTLE, seededRandom(3)))
    const extended = extendBelt(start)
    expect(extended.capacity).toBe(60 + EXTRA_ROOM)
    const mostLifted = Math.max(...start.level.scramble.map((_, cell) => play(extended, cell)?.result.lifted.length ?? 0))
    expect(mostLifted).toBe(15)
  })

  it('is won by following the hints', () => {
    const random = seededRandom(3)
    let session = startSession(makeLevel(kitten, GENTLE, random))
    for (let count = 0; count < 200 && !won(session); count++) session = play(session, hint(session, random)!)!.session
    expect(won(session)).toBe(true)
  })

  it('rewinds a stuck game to a position that has a hint', () => {
    const random = seededRandom(5)
    let session = startSession(makeLevel(kitten, { capacity: 20 }, random))
    while (!stuck(session) && !won(session)) {
      const { gems } = session.history.at(-1)!
      const moves = gems.map((_, cell) => play(session, cell)?.session).filter((next) => next !== undefined)
      session = moves.reduce((worst, next) => (next.history.at(-1)!.belt.length > worst.history.at(-1)!.belt.length ? next : worst))
    }
    expect(stuck(session)).toBe(true)
    const earlier = rewind(session, random)
    expect(stuck(earlier)).toBe(false)
    expect(hint(earlier, random)).not.toBeNull()
  })
})

it('groups gems that only touch by a corner', () => {
  const picture = { width: 2, height: 2, palette: ['#000000', '#ffffff'], backings: [0, 1, 1, 0] }
  expect(groupAt(picture, [1, 0, 0, 1], 0)).toEqual([0, 3])
})
