import { describe, expect, it } from 'vitest'
import { IMPOSED_SIZES, WISHES as PHOTO_WISHES } from '../photo/difficulty.ts'
import { ALBUMS, pageOf } from '../pictures/album.ts'
import { heart } from '../pictures/testing/heart.ts'
import { fill, giveAway, startColouring } from '../rules/colouring.ts'
import { makeClues } from '../rules/makeClues.ts'
import { makeLevel } from '../rules/makeLevel.ts'
import { seededRandom } from '../rules/random.ts'
import { current, extendBelt, play, type Session, startSession, undo } from '../rules/session.ts'
import { blobs } from '../rules/testing/blobs.ts'
import {
  addPhoto,
  currentGoal,
  EMPTY_LIBRARY,
  findLevel,
  isOpen,
  nextLevel,
  recordColouring,
  recordWin,
  removePhoto,
  saveColouring,
  saveGame,
} from './library.ts'
import { parseLibrary } from './parseLibrary.ts'
import { starsIn, wayFor } from './progress.ts'
import { toColouring, toSavedColouring } from './savedColouring.ts'
import { toSavedGame, toSession } from './savedGame.ts'
import { decodeGift, encodeGift } from './shareCode.ts'
import { starsFor, starsForMystery } from './stars.ts'

const ALBUM = ALBUMS.classic
const WISHES = { capacity: 30 }
const touched = (session: Session, count: number) =>
  session.level.proof.slice(session.touches.length, session.touches.length + count).reduce((now, cell) => play(now, cell)!.session, session)

describe('album', () => {
  const [first, second, third] = pageOf('tea')

  it('opens the pictures of a theme one win at a time', () => {
    expect(isOpen(EMPTY_LIBRARY, first!)).toBe(true)
    expect(isOpen(EMPTY_LIBRARY, second!)).toBe(false)
    const library = recordWin(EMPTY_LIBRARY, first!.id, { stars: 1, touches: 90 })
    expect(isOpen(library, second!)).toBe(true)
    expect(isOpen(library, third!)).toBe(false)
    expect(nextLevel(library, first!.id)).toBe(second)
  })

  it('offers nothing once everything is won', () => {
    const library = ALBUM.reduce((now, { id }) => recordWin(now, id, { stars: 3, touches: 1 }), EMPTY_LIBRARY)
    expect(nextLevel(library, first!.id)).toBeUndefined()
  })

  it('brings the player back to the last game started, then to the first picture to win', () => {
    const start = startSession(makeLevel(heart, WISHES, seededRandom(1)))
    const game = toSavedGame(touched(start, 1))
    expect(currentGoal(EMPTY_LIBRARY, 'classic')).toEqual({ level: ALBUM[0], started: false })
    const both = saveGame(saveGame(EMPTY_LIBRARY, first!.id, game), ALBUM[0]!.id, game)
    expect(currentGoal(both, 'classic')?.level).toBe(ALBUM[0])
    expect(currentGoal(saveGame(both, first!.id, game), 'classic')).toEqual({ level: first, started: true })
    expect(currentGoal(saveGame(EMPTY_LIBRARY, first!.id, toSavedGame(start)), 'classic')?.started).toBe(false)
  })

  it('keeps the best result only', () => {
    const good = recordWin(EMPTY_LIBRARY, 'heart', { stars: 3, touches: 20 })
    expect(recordWin(good, 'heart', { stars: 1, touches: 60 }).results.heart).toEqual({ stars: 3, touches: 20 })
    expect(recordWin(good, 'heart', { stars: 3, touches: 18 }).results.heart?.touches).toBe(18)
  })
})

describe('large format', () => {
  const [first, second] = pageOf('tea')
  const [large, nextLarge] = pageOf('tea', 'large')
  const result = { stars: 2, touches: 90 } as const
  const opened = recordWin(EMPTY_LIBRARY, first!.id, result)

  it('has every picture of the album, in the same order, with more cells', () => {
    expect(ALBUMS.large.map(({ theme, name }) => `${theme}/${name}`)).toEqual(ALBUM.map(({ id }) => id))
    for (const [index, { picture }] of ALBUMS.large.entries()) {
      expect(picture.backings.length).toBeGreaterThan(ALBUM[index]!.picture.backings.length)
    }
  })

  it('opens a picture once its classic one is won', () => {
    expect(isOpen(EMPTY_LIBRARY, large!)).toBe(false)
    expect(isOpen(opened, large!)).toBe(true)
    expect(isOpen(opened, nextLarge!)).toBe(false)
  })

  it('keeps its own results and does not open classic pictures', () => {
    const library = recordWin(EMPTY_LIBRARY, large!.id, result)
    expect(library.results[first!.id]).toBeUndefined()
    expect(isOpen(library, second!)).toBe(false)
  })

  it('goes on with large pictures only', () => {
    const both = recordWin(opened, second!.id, result)
    expect(nextLevel(both, large!.id)).toBe(nextLarge)
    expect(nextLevel(opened, large!.id)).toBeUndefined()
  })

  it('offers a large picture to win, or a classic one when none is open', () => {
    expect(currentGoal(opened, 'large')?.level).toBe(large)
    expect(currentGoal(EMPTY_LIBRARY, 'large')?.level).toBe(ALBUM[0])
  })

  it('resumes the last game started whatever its format', () => {
    const game = toSavedGame(touched(startSession(makeLevel(heart, WISHES, seededRandom(1))), 1))
    expect(currentGoal(saveGame(opened, large!.id, game), 'classic')).toEqual({ level: large, started: true })
    expect(findLevel(opened, large!.id)).toBe(large)
  })
})

describe('photos', () => {
  it('are numbered, kept once each, and removed with all that depends on them', () => {
    const { library, photo } = addPhoto(EMPTY_LIBRARY, 'photo', heart, WISHES)
    expect(addPhoto(library, 'gift', heart, WISHES).photo).toBe(photo)
    const other = { ...heart, palette: [...heart.palette].reverse() }
    expect(addPhoto(library, 'photo', other, WISHES).photo.number).toBe(2)
    const won = recordWin(library, photo.id, { stars: 2, touches: 30 })
    expect(removePhoto(won, photo.id)).toEqual(EMPTY_LIBRARY)
  })
})

describe('saved game', () => {
  const start = startSession(makeLevel(heart, { capacity: 20 }, seededRandom(2)))

  it('gives back the position and what came before it', () => {
    const session = touched(start, 4)
    const saved = JSON.parse(JSON.stringify(saveGame(EMPTY_LIBRARY, 'heart', toSavedGame(session)))).games.heart
    expect(toSession(heart, saved)).toEqual(session)
  })

  it('remembers when the belt was extended, even after undoing further', () => {
    const extended = touched(extendBelt(touched(start, 3)), 1)
    expect(toSession(heart, toSavedGame(extended))).toEqual(extended)
    const undone = touched(undo(undo(undo(extended))), 2)
    expect(current(toSession(heart, toSavedGame(undone))!)).toEqual(current(undone))
  })

  it('is dropped when it was played under older rules, but not the stars', () => {
    const library = recordWin(saveGame(EMPTY_LIBRARY, 'heart', toSavedGame(start)), 'kitten', { stars: 2, touches: 30 })
    expect(parseLibrary(JSON.stringify(library))).toEqual(library)
    const { rules, ...older } = library.games.heart!
    expect(parseLibrary(JSON.stringify({ ...library, games: { heart: older } }))).toEqual({ ...library, games: {} })
  })

  it('is dropped when the picture changed', () => {
    expect(toSession({ ...heart, backings: heart.backings.slice(1) }, toSavedGame(start))).toBeNull()
  })
})

describe('colourings', () => {
  const [first, second] = pageOf('tea')
  const fresh = startColouring('mystery', heart, makeClues(heart, seededRandom(1)))
  const begun = giveAway(fresh)!.colouring

  it('are kept apart for each variant, and open no picture', () => {
    const library = recordColouring(EMPTY_LIBRARY, 'guided', first!.id, null)
    expect(library.results).toEqual({})
    expect(library.colourings.mystery.results).toEqual({})
    expect(isOpen(library, second!)).toBe(false)
    expect(nextLevel(library, first!.id, 'guided')?.theme).not.toBe('tea')
  })

  it('keep the best stars', () => {
    const good = recordColouring(EMPTY_LIBRARY, 'mystery', 'heart', 2)
    expect(starsIn(recordColouring(good, 'mystery', 'heart', 1), 'mystery', 'heart')).toBe(2)
    expect(starsIn(recordColouring(good, 'mystery', 'heart', 3), 'mystery', 'heart')).toBe(3)
  })

  it('are resumed in their own variant only', () => {
    const library = saveColouring(EMPTY_LIBRARY, 'mystery', second!.id, toSavedColouring(begun))
    expect(currentGoal(library, 'classic', 'mystery')).toEqual({ level: second, started: true })
    expect(currentGoal(library, 'classic', 'guided')?.started).toBe(false)
    expect(currentGoal(library, 'classic')?.started).toBe(false)
  })

  it('come back as they were left', () => {
    const zone = fresh.map.zones.findIndex((_, index) => !fresh.clues.includes(index))
    const colours = [...heart.palette.keys()]
    const slipped = colours.reduce((now, colour) => fill(now, zone, colour)?.colouring ?? now, fresh)
    const saved = JSON.parse(JSON.stringify(toSavedColouring(slipped)))
    expect(toColouring('mystery', heart, saved)).toEqual(slipped)
    expect(toColouring('mystery', heart, { ...saved, zones: 1 })).toBeNull()
  })

  it('are missing from older libraries, which stay readable', () => {
    const { colourings, ...older } = recordWin(EMPTY_LIBRARY, 'heart', { stars: 2, touches: 30 })
    expect(parseLibrary(JSON.stringify(older))).toEqual({ ...older, colourings })
  })

  it('go away with their photo', () => {
    const { library, photo } = addPhoto(EMPTY_LIBRARY, 'photo', heart, WISHES)
    const coloured = saveColouring(recordColouring(library, 'guided', photo.id, null), 'mystery', photo.id, toSavedColouring(begun))
    expect(removePhoto(coloured, photo.id)).toEqual(EMPTY_LIBRARY)
  })

  it('are guided when there is too little to deduce', () => {
    const plain = { picture: { width: 2, height: 1, palette: ['#ff0000', '#00ff00'], backings: [0, 1] } }
    expect(wayFor(plain, 'mystery')).toBe('guided')
    expect(wayFor(plain, 'sorting')).toBe('sorting')
    expect(wayFor(first!, 'mystery')).toBe('mystery')
  })
})

describe('share code', () => {
  it('gives back every picture of the album', () => {
    for (const { picture, wishes } of [...ALBUM, ...ALBUMS.large])
      expect(decodeGift(encodeGift({ picture, wishes }))).toEqual({ picture, wishes })
  })

  it('gives back a picture of the largest difficulty', () => {
    const palette = Array.from({ length: 8 }, (_, index) => `#00000${index}`)
    const picture = { ...blobs(IMPOSED_SIZES.expert!, 8, seededRandom(0)), palette }
    const gift = { picture, wishes: PHOTO_WISHES.expert }
    expect(decodeGift(encodeGift(gift))).toEqual(gift)
  })

  it.each(['', 'hello', '!!!', 'AQID', `${encodeGift({ picture: heart, wishes: WISHES })}AAAA`])('refuses %j', (text) => {
    expect(decodeGift(text)).toBeNull()
  })
})

it('gives stars by comparison with the proof', () => {
  expect(starsFor(40, 40, false)).toBe(3)
  expect(starsFor(40, 40, true)).toBe(2)
  expect(starsFor(60, 40, false)).toBe(2)
  expect(starsFor(100, 40, false)).toBe(1)
})

it('gives stars to a mystery by its mistakes and hints', () => {
  expect([0, 1, 2, 3].map(starsForMystery)).toEqual([3, 2, 2, 1])
})
