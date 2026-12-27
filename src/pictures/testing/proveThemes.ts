import { expect, it } from 'vitest'
import { makeLevel, proves } from '../../rules/makeLevel.ts'
import { seededRandom } from '../../rules/random.ts'
import { pageOf, type Theme } from '../album.ts'

/** One file for each pair of themes, so that Vitest proves them side by side. */
export const proveThemes = (...themes: readonly Theme[]) => {
  const levels = themes.flatMap((theme) => pageOf(theme)).map((level) => [level.id, level] as const)
  it.each(levels)('%s can be won with its own belt', { timeout: 60_000 }, (_, { picture, wishes }) => {
    for (const seed of [4, 5]) {
      const level = makeLevel(picture, wishes, seededRandom(seed))
      expect(proves(level)).toBe(true)
      expect(level.capacity).toBe(wishes.capacity)
    }
  })
}
