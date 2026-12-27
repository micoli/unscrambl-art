import { expect, it } from 'vitest'
import { makeLevel, proves } from '../rules/makeLevel.ts'
import { seededRandom } from '../rules/random.ts'
import { blobs } from '../rules/testing/blobs.ts'
import { IMPOSED_SIZES, WISHES } from './difficulty.ts'

const PATIENCE = 60_000

it.each([0, 1])(
  'proves a picture of the difficulty expert with the belt it asks for, seed %i',
  (seed) => {
    const random = seededRandom(seed)
    const level = makeLevel(blobs(IMPOSED_SIZES.expert!, 8, random), WISHES.expert, random)
    expect(proves(level)).toBe(true)
    expect(level.capacity).toBe(WISHES.expert.capacity)
  },
  PATIENCE,
)
