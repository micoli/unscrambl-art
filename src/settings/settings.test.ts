import { expect, it } from 'vitest'
import { DEFAULTS, parseSettings } from './settings.ts'

it.each([null, '', '{', 'null', '3', '{"sounds":"loud"}'])('falls back on the defaults for %j', (text) => {
  expect(parseSettings(text)).toEqual(DEFAULTS)
})

it('keeps what was chosen and ignores the rest', () => {
  expect(parseSettings('{"sounds":false,"music":true}')).toEqual({ ...DEFAULTS, sounds: false })
})
