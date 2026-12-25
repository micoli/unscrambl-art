import type { Picture } from '../rules/level.ts'
import { makeLevel, type Wishes } from '../rules/makeLevel.ts'
import { seededRandom } from '../rules/random.ts'

export interface Order {
  picture: Picture
  wishes: Wishes
  seed: number
}

self.onmessage = ({ data }: MessageEvent<Order>) => {
  self.postMessage(makeLevel(data.picture, data.wishes, seededRandom(data.seed)))
}
