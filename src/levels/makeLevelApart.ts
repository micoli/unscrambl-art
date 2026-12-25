import type { Level, Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import type { Order } from './levelWorker.ts'

/** Makes a level without freezing the page. An aborted order never answers. */
export const makeLevelApart = (picture: Picture, wishes: Wishes, signal?: AbortSignal) =>
  new Promise<Level>((resolve, reject) => {
    const worker = new Worker(new URL('./levelWorker.ts', import.meta.url), { type: 'module' })
    signal?.addEventListener('abort', () => worker.terminate())
    worker.onmessage = ({ data }: MessageEvent<Level>) => {
      worker.terminate()
      resolve(data)
    }
    worker.onerror = (event) => {
      worker.terminate()
      reject(new Error(event.message))
    }
    worker.postMessage({ picture, wishes, seed: Date.now() } satisfies Order)
  })
