import { useSyncExternalStore } from 'react'
import { EMPTY_LIBRARY, type Library } from './library.ts'

const KEY = 'unscrambl-art.library.v1'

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

const read = () => {
  try {
    return parseLibrary(localStorage.getItem(KEY))
  } catch {
    return EMPTY_LIBRARY
  }
}

let library = read()
const listeners = new Set<() => void>()

const announce = () => {
  for (const listener of listeners) listener()
}

// Another tab may have played meanwhile.
addEventListener('storage', (event) => {
  if (event.key !== KEY) return
  library = read()
  announce()
})

export const currentLibrary = () => library

/** Returns whether the change could be written; it stays in memory in any case. */
export const updateLibrary = (change: (library: Library) => Library): boolean => {
  library = change(library)
  announce()
  try {
    localStorage.setItem(KEY, JSON.stringify(library))
    return true
  } catch {
    return false
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useLibrary = () => useSyncExternalStore(subscribe, currentLibrary)
