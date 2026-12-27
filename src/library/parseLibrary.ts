import { type Colourings, EMPTY_LIBRARY, type Library, RULES } from './library.ts'
import { COLOURING_RULES } from './savedColouring.ts'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const underRules = (games: Record<string, unknown>, rules: number) =>
  Object.fromEntries(Object.entries(games).filter(([, game]) => isRecord(game) && game.rules === rules))

/** Libraries written before the colouring mode have none. */
const parseColourings = (saved: unknown) => {
  const { results, games } = isRecord(saved) ? saved : {}
  return { results: isRecord(results) ? results : {}, games: isRecord(games) ? underRules(games, COLOURING_RULES) : {} } as Colourings
}

export const parseLibrary = (text: string | null): Library => {
  if (!text) return EMPTY_LIBRARY
  try {
    const { photos, results, games, colourings } = JSON.parse(text)
    if (!Array.isArray(photos) || !isRecord(results) || !isRecord(games)) return EMPTY_LIBRARY
    return {
      photos,
      results,
      games: underRules(games, RULES),
      colourings: { guided: parseColourings(colourings?.guided), mystery: parseColourings(colourings?.mystery) },
    } as Library
  } catch {
    return EMPTY_LIBRARY
  }
}
