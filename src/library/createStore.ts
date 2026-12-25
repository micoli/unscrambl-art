import { useSyncExternalStore } from 'react'

/** A value kept in the localStorage and shared by every component and every tab. */
export const createStore = <Value>(key: string, parse: (text: string | null) => Value) => {
  const read = () => {
    try {
      return parse(localStorage.getItem(key))
    } catch {
      return parse(null)
    }
  }

  let value = read()
  const listeners = new Set<() => void>()
  const announce = () => {
    for (const listener of listeners) listener()
  }

  // Another tab may have written meanwhile.
  addEventListener('storage', (event) => {
    if (event.key !== key) return
    value = read()
    announce()
  })

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const current = () => value

  return {
    current,
    /** Returns whether the change could be written; it stays in memory in any case. */
    update: (change: (value: Value) => Value): boolean => {
      value = change(value)
      announce()
      try {
        localStorage.setItem(key, JSON.stringify(value))
        return true
      } catch {
        return false
      }
    },
    use: () => useSyncExternalStore(subscribe, current),
  }
}
