import { expect, it } from 'vitest'
import { decodeGift } from '../../library/shareCode.ts'
import { makeLevel, proves } from '../../rules/makeLevel.ts'
import { seededRandom } from '../../rules/random.ts'
import { CUT_LARGE } from '../cutLarge.ts'

export const proveLarge = (theme: keyof typeof CUT_LARGE) => {
  it.each(Object.entries<string>(CUT_LARGE[theme]))('large %s can be won with its own belt', { timeout: 60_000 }, (_, code) => {
    const { picture, wishes } = decodeGift(code)!
    expect(Math.max(picture.width, picture.height)).toBe(48)
    for (const seed of [4, 5]) {
      const level = makeLevel(picture, wishes, seededRandom(seed))
      expect(proves(level)).toBe(true)
      expect(level.capacity).toBe(wishes.capacity)
    }
  })
}
