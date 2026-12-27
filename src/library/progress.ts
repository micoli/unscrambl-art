import { suitsMystery } from '../rules/makeClues.ts'
import type { AnyLevel, Library } from './library.ts'
import type { Way } from './mode.ts'

/** A picture with too little to deduce is only offered guided. */
export const wayFor = ({ picture }: Pick<AnyLevel, 'picture'>, way: Way): Way =>
  way === 'mystery' && !suitsMystery(picture) ? 'guided' : way

const resultOf = (library: Library, way: Way, id: string) => (way === 'sorting' ? library.results[id] : library.colourings[way].results[id])

export const isWonIn = (library: Library, way: Way, id: string) => resultOf(library, way, id) !== undefined

export const starsIn = (library: Library, way: Way, id: string) => resultOf(library, way, id)?.stars ?? 0

/** The pictures started and not finished, the last one played coming last. */
export const startedIn = (library: Library, way: Way): string[] => {
  if (way === 'sorting') return Object.keys(library.games).filter((id) => library.games[id]!.touches.length > 0)
  const { games } = library.colourings[way]
  return Object.keys(games).filter((id) => games[id]!.filled.length + games[id]!.mistakes.length > 0)
}
