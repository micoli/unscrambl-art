import type { Level, Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import type { Order } from './levelWorker.ts'
import { workApart } from './workApart.ts'

export const makeLevelApart = (picture: Picture, wishes: Wishes, signal?: AbortSignal) => {
  const worker = new Worker(new URL('./levelWorker.ts', import.meta.url), { type: 'module' })
  return workApart<Level>(worker, { picture, wishes, seed: Date.now() } satisfies Order, signal)
}
