import { expect, it } from 'vitest'
import { makeLevel, proves } from '../rules/makeLevel.ts'
import { seededRandom } from '../rules/random.ts'
import { ALBUM } from './album.ts'

it.each(ALBUM.map((level) => [level.id, level] as const))(
  '%s can be won with its own belt',
  (_, { picture, wishes }) => {
    for (const seed of [1, 2, 3]) {
      const level = makeLevel(picture, wishes, seededRandom(seed))
      expect(proves(level)).toBe(true)
      expect(level.capacity).toBe(wishes.capacity)
    }
  },
  30_000,
)
