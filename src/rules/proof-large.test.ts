import { expect, it } from 'vitest'
import { makeLevel, proves } from './makeLevel.ts'
import { seededRandom } from './random.ts'
import { blobs } from './testing/blobs.ts'

const PATIENCE = 60_000

it.each([0, 1, 2, 3])(
  'proves a picture of 28 cells and 8 colours with a small belt, seed %i',
  (seed) => {
    const random = seededRandom(seed)
    expect(proves(makeLevel(blobs(28, 8, random), { capacity: 10 }, random))).toBe(true)
  },
  PATIENCE,
)
