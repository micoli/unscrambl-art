import { ALBUMS, type AlbumLevel, classicId, type Format, pageOf } from '../pictures/album.ts'
import type { Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import type { Stars } from './stars.ts'

export interface PhotoLevel {
  id: string
  /** A gift came by link from someone else. */
  origin: 'photo' | 'gift'
  number: number
  picture: Picture
  wishes: Wishes
}

export interface Result {
  stars: Stars
  touches: number
}

/** Goes up when the same touches no longer lead to the same positions. */
export const RULES = 2

/** A game left unfinished: replaying its touches gives back every position. */
export interface SavedGame {
  rules: number
  scramble: readonly number[]
  capacity: number
  proof: readonly number[]
  touches: readonly number[]
  extendedAt: number | null
}

export interface Library {
  photos: readonly PhotoLevel[]
  results: Readonly<Record<string, Result>>
  games: Readonly<Record<string, SavedGame>>
}

export type AnyLevel = AlbumLevel | PhotoLevel

export const EMPTY_LIBRARY: Library = { photos: [], results: {}, games: {} }

const without = <Value>(record: Readonly<Record<string, Value>>, id: string) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => key !== id))

const albumLevel = (id: string) => [...ALBUMS.classic, ...ALBUMS.large].find((level) => level.id === id)

export const findLevel = (library: Library, id: string): AnyLevel | undefined =>
  albumLevel(id) ?? library.photos.find((photo) => photo.id === id)

const samePicture = (a: Picture, b: Picture) =>
  a.width === b.width && a.palette.join() === b.palette.join() && a.backings.join() === b.backings.join()

/** Adds a picture, or finds the one already there, so that opening a link twice gives one level. */
export const addPhoto = (library: Library, origin: PhotoLevel['origin'], picture: Picture, wishes: Wishes) => {
  const known = library.photos.find((photo) => samePicture(photo.picture, picture))
  if (known) return { library, photo: known }
  const number = Math.max(0, ...library.photos.filter((photo) => photo.origin === origin).map((photo) => photo.number)) + 1
  const photo: PhotoLevel = { id: `${origin}-${Date.now().toString(36)}-${number}`, origin, number, picture, wishes }
  return { library: { ...library, photos: [photo, ...library.photos] }, photo }
}

export const removePhoto = (library: Library, id: string): Library => ({
  photos: library.photos.filter((photo) => photo.id !== id),
  results: without(library.results, id),
  games: without(library.games, id),
})

export const saveGame = (library: Library, id: string, game: SavedGame): Library => ({
  ...library,
  // Put back at the end, so that the last game played comes last.
  games: { ...without(library.games, id), [id]: game },
})

const isBetter = (result: Result, best: Result | undefined) =>
  !best || result.stars > best.stars || (result.stars === best.stars && result.touches < best.touches)

export const recordWin = (library: Library, id: string, result: Result): Library => ({
  ...library,
  results: isBetter(result, library.results[id]) ? { ...library.results, [id]: result } : library.results,
  games: without(library.games, id),
})

/** The first picture of a theme is open, and each win opens the next. A large picture is opened by winning its classic one. */
export const isOpen = (library: Library, level: AlbumLevel) => {
  if (level.format === 'large') return library.results[classicId(level)] !== undefined
  const page = pageOf(level.theme)
  const before = page[page.indexOf(level) - 1]
  return !before || library.results[before.id] !== undefined
}

const firstToWin = (library: Library, format: Format) =>
  ALBUMS[format].find((level) => isOpen(library, level) && !library.results[level.id])

/** What to offer on the home: the last picture started, whatever its format, or else the first one to win. */
export const currentGoal = (library: Library, format: Format): { level: AnyLevel; started: boolean } | undefined => {
  const started = Object.keys(library.games)
    .filter((id) => library.games[id]!.touches.length > 0)
    .flatMap((id) => findLevel(library, id) ?? [])
    .at(-1)
  if (started) return { level: started, started: true }
  // Without any large picture to win, a classic one opens the next.
  const level = firstToWin(library, format) ?? firstToWin(library, 'classic')
  return level && { level, started: false }
}

/** What to offer after a win, in the same format: the rest of the theme, then any open picture not won yet. */
export const nextLevel = (library: Library, id: string): AlbumLevel | undefined => {
  const level = albumLevel(id)
  if (!level) return undefined
  const waiting = ALBUMS[level.format].filter((other) => other.id !== id && isOpen(library, other) && !library.results[other.id])
  return waiting.find((other) => other.theme === level.theme) ?? waiting[0]
}
