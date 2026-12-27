export const CHECK_EVERY = 10 * 60 * 1000

type Registration = Pick<ServiceWorkerRegistration, 'active' | 'installing' | 'waiting' | 'update' | 'addEventListener'>

/** A new version is offered once its files are all downloaded: its worker then waits to replace the current one. */
export const createNewVersion = () => {
  let ready: ServiceWorker | null = null
  let postponed: ServiceWorker | null = null
  const listeners = new Set<() => void>()
  const announce = () => {
    for (const listener of listeners) listener()
  }

  return {
    current: () => ready !== null && ready !== postponed,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    follow: (registration: Registration) => {
      const look = () => {
        // The very first worker also waits for an instant, but replaces nothing.
        if (!registration.active || !registration.waiting) return
        ready = registration.waiting
        announce()
      }
      const followInstall = () => registration.installing?.addEventListener('statechange', look)
      const check = () => {
        if (document.visibilityState !== 'visible') return
        // Fails without a connection: the next check will do.
        registration.update().catch(() => {})
      }

      registration.addEventListener('updatefound', followInstall)
      followInstall()
      look()
      check()
      setInterval(check, CHECK_EVERY)
      document.addEventListener('visibilitychange', check)
    },
    postpone: () => {
      postponed = ready
      announce()
    },
    load: () => {
      // Another tab may have loaded it already.
      if (ready?.state !== 'installed') return location.reload()
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
      ready.postMessage('replace')
    },
  }
}

export const newVersion = createNewVersion()
