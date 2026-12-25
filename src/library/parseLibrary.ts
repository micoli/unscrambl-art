import { EMPTY_LIBRARY, type Library, RULES } from './library.ts'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const underCurrentRules = (games: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(games).filter(([, game]) => isRecord(game) && game.rules === RULES))

export const parseLibrary = (text: string | null): Library => {
  if (!text) return EMPTY_LIBRARY
  try {
    const { photos, results, games } = JSON.parse(text)
    if (!Array.isArray(photos) || !isRecord(results) || !isRecord(games)) return EMPTY_LIBRARY
    return { photos, results, games: underCurrentRules(games) } as Library
  } catch {
    return EMPTY_LIBRARY
  }
}
