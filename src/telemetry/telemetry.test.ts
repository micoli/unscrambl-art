import { describe, expect, it } from 'vitest'
import type { PhotoLevel } from '../library/library.ts'
import { DIFFICULTIES, WISHES } from '../photo/difficulty.ts'
import { ALBUMS } from '../pictures/album.ts'
import { fill, startColouring } from '../rules/colouring.ts'
import type { Level } from '../rules/level.ts'
import { play, type Session, startSession, undo } from '../rules/session.ts'
import { describeLevel } from './describeLevel.ts'
import { type GameEvent, watchColouring, watchGame } from './watchGame.ts'

const level: Level = {
  width: 4,
  height: 1,
  palette: ['a', 'b'],
  backings: [0, 0, 1, 1],
  scramble: [1, 1, 0, 0],
  capacity: 8,
  proof: [0, 2],
}
const tight: Level = { ...level, capacity: 1 }

const touched = (session: Session, cell: number) => play(session, cell)!.session

const watched = (start: Session) => {
  const events: GameEvent[] = []
  return { events, game: watchGame(start, (event) => events.push(event)) }
}

describe('watchGame', () => {
  it('reports a start on the first touch, then the win', () => {
    const start = startSession(level)
    const { events, game } = watched(start)
    const first = touched(start, 0)
    game.touched(first)
    expect(events).toEqual(['started'])
    game.touched(touched(first, 2))
    expect(events).toEqual(['started', 'won'])
  })

  it('reports a failure once, even when the player undoes and gets stuck again', () => {
    const start = startSession(tight)
    const { events, game } = watched(start)
    const full = touched(start, 0)
    game.touched(full)
    game.touched(touched(undo(full), 0))
    expect(events).toEqual(['started', 'failed'])
  })

  it('does not start a resumed game again', () => {
    const resumed = touched(startSession(level), 0)
    const { events, game } = watched(resumed)
    game.touched(touched(resumed, 2))
    expect(events).toEqual(['won'])
  })

  it('counts a restart as a new game', () => {
    const start = startSession(level)
    const { events, game } = watched(start)
    game.touched(touched(start, 0))
    game.restarted()
    game.touched(touched(start, 0))
    expect(events).toEqual(['started', 'started'])
  })
})

describe('watchColouring', () => {
  it('reports a start and a win once each, and a restart as a new game', () => {
    const events: GameEvent[] = []
    const start = startColouring('guided', level)
    const watch = watchColouring(start, (event) => events.push(event))
    const half = fill(start, 0, 0)!.colouring
    watch.changed(half)
    watch.changed(fill(half, 1, 1)!.colouring)
    expect(events).toEqual(['started', 'won'])
    watch.restarted()
    watch.changed(half)
    expect(events).toEqual(['started', 'won', 'started'])
  })

  it('does not start a resumed colouring again', () => {
    const events: GameEvent[] = []
    const half = fill(startColouring('guided', level), 0, 0)!.colouring
    watchColouring(half, (event) => events.push(event)).changed(fill(half, 1, 1)!.colouring)
    expect(events).toEqual(['won'])
  })
})

describe('describeLevel', () => {
  it('tells the pictures of the game from those of a player', () => {
    const album = ALBUMS.classic[0]!
    const photo: PhotoLevel = { id: 'photo-abc-1', origin: 'photo', number: 1, picture: level, wishes: { capacity: 25 } }
    expect(describeLevel(album)).toMatchObject({ origin: 'album', level: album.id, format: 'classic' })
    expect(describeLevel(ALBUMS.large[0]!)).toMatchObject({ level: album.id, format: 'large', capacity: 60 })
    expect(describeLevel(photo)).toEqual({ origin: 'photo', level: 'photo/cheeky', difficulty: 'cheeky', capacity: 25 })
    expect(describeLevel({ ...photo, origin: 'gift' })).toMatchObject({ origin: 'gift' })
  })

  it.each(DIFFICULTIES)('recognises a photo made with the difficulty %s', (difficulty) => {
    const photo: PhotoLevel = { id: 'photo-abc-1', origin: 'photo', number: 1, picture: level, wishes: WISHES[difficulty] }
    expect(describeLevel(photo)).toMatchObject({ difficulty })
  })
})
