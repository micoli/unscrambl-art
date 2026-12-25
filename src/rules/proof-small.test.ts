import { expect, it } from 'vitest'
import { makeLevel, proves } from './makeLevel.ts'
import { seededRandom } from './random.ts'
import { blobs } from './testing/blobs.ts'

it.each([0, 1, 2, 3])('proves a picture of 12 cells and 4 colours with a small belt, seed %i', (seed) => {
  const random = seededRandom(seed)
  expect(proves(makeLevel(blobs(12, 4, random), { capacity: 10, forgiving: false }, random))).toBe(true)
})
