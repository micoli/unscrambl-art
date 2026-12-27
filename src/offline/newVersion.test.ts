import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CHECK_EVERY, createNewVersion } from './newVersion.ts'

const worker = () => new EventTarget() as ServiceWorker

class FakeRegistration extends EventTarget {
  active: ServiceWorker | null = worker()
  installing: ServiceWorker | null = null
  waiting: ServiceWorker | null = null
  update = vi.fn(() => Promise.reject(new Error('offline')))

  install() {
    const next = worker()
    this.installing = next
    this.dispatchEvent(new Event('updatefound'))
    this.installing = null
    this.waiting = next
    next.dispatchEvent(new Event('statechange'))
  }
}

const page = Object.assign(new EventTarget(), { visibilityState: 'visible' })

beforeEach(() => {
  vi.useFakeTimers()
  page.visibilityState = 'visible'
  vi.stubGlobal('document', page)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const followed = (registration = new FakeRegistration()) => {
  const version = createNewVersion()
  version.follow(registration as unknown as ServiceWorkerRegistration)
  return { registration, version }
}

describe('newVersion', () => {
  it('checks at the start, every ten minutes and when the game comes back', () => {
    const { registration } = followed()
    expect(registration.update).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(CHECK_EVERY)
    expect(registration.update).toHaveBeenCalledTimes(2)
    page.dispatchEvent(new Event('visibilitychange'))
    expect(registration.update).toHaveBeenCalledTimes(3)
  })

  it('does not check while hidden', () => {
    const { registration } = followed()
    page.visibilityState = 'hidden'
    vi.advanceTimersByTime(CHECK_EVERY)
    expect(registration.update).toHaveBeenCalledTimes(1)
  })

  it('offers a version already waiting at the start', () => {
    const registration = new FakeRegistration()
    registration.waiting = worker()
    expect(followed(registration).version.current()).toBe(true)
  })

  it('offers nothing on the first visit', () => {
    const registration = new FakeRegistration()
    registration.active = null
    const { version } = followed(registration)
    registration.install()
    expect(version.current()).toBe(false)
  })

  it('stays quiet once postponed, until a newer version comes', () => {
    const { registration, version } = followed()
    registration.install()
    expect(version.current()).toBe(true)
    version.postpone()
    expect(version.current()).toBe(false)
    registration.install()
    expect(version.current()).toBe(true)
  })
})
