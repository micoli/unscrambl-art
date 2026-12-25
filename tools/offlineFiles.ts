import type { Plugin } from 'vite'

/** Tells public/sw.js which files to keep for playing offline. */
export const offlineFiles = (): Plugin => ({
  name: 'offline-files',
  apply: 'build',
  generateBundle: {
    order: 'post',
    async handler(_, bundle) {
      const contents = Object.values(bundle).map((file) => (file.type === 'chunk' ? file.code : file.source))
      const digest = await crypto.subtle.digest('SHA-256', await new Blob(contents as BlobPart[]).arrayBuffer())
      const version = [...new Uint8Array(digest)].slice(0, 6).map((byte) => byte.toString(16).padStart(2, '0'))
      const files = [...Object.keys(bundle), 'manifest.webmanifest', 'icon.svg', 'icon-192.png'].map((name) => `./${name}`)
      const source = `self.GAME = ${JSON.stringify({ version: version.join(''), files })}\n`
      this.emitFile({ type: 'asset', fileName: 'files.js', source })
    },
  },
})
