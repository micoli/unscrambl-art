import { createStore } from './createStore.ts'
import { EMPTY_LIBRARY, type Library } from './library.ts'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export const parseLibrary = (text: string | null): Library => {
  if (!text) return EMPTY_LIBRARY
  try {
    const { photos, results, games } = JSON.parse(text)
    if (!Array.isArray(photos) || !isRecord(results) || !isRecord(games)) return EMPTY_LIBRARY
    return { photos, results, games } as Library
  } catch {
    return EMPTY_LIBRARY
  }
}

export const { current: currentLibrary, update: updateLibrary, use: useLibrary } = createStore('unscrambl-art.library.v1', parseLibrary)
