// Written by the build, it sets self.GAME = { version, files }. A new version makes the browser install this worker again.
importScripts('./files.js')

const PREFIX = 'unscrambl-art-'
const CACHE = PREFIX + self.GAME.version

self.addEventListener('install', (event) => {
  const files = self.GAME.files.map((file) => new Request(file, { cache: 'reload' }))
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(files)))
})

self.addEventListener('activate', (event) => {
  const dropOld = async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)))
    await self.clients.claim()
  }
  event.waitUntil(dropOld())
})

// Sent when the player accepts the new version.
self.addEventListener('message', (event) => {
  if (event.data === 'replace') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const answer = async () => {
    const cache = await caches.open(CACHE)
    // Some hosts answer with Vary: Origin, which would hide the scripts and styles kept here.
    const known = await cache.match(request.mode === 'navigate' ? './index.html' : request, { ignoreSearch: true, ignoreVary: true })
    return known ?? fetch(request)
  }
  event.respondWith(answer())
})
