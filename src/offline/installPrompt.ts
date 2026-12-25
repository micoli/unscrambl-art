/** Chrome only; missing from the types of the DOM. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

let waiting: InstallEvent | null = null
const listeners = new Set<() => void>()

const keep = (event: InstallEvent | null) => {
  waiting = event
  for (const listener of listeners) listener()
}

// Fires once, early, so it must be caught before any screen asks for it.
addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  keep(event as InstallEvent)
})
addEventListener('appinstalled', () => keep(null))

export const installPrompt = {
  current: () => waiting,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  show: () => {
    waiting?.prompt().catch(() => {})
    keep(null)
  },
}
