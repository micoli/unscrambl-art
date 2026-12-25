import type { AnyLevel } from './library.ts'
import { encodeGift } from './shareCode.ts'

export const GIFT_MARK = '#picture='

/** The picture is after the #, which browsers never send to the server. */
export const linkTo = (level: AnyLevel) => `${location.origin}${location.pathname}${GIFT_MARK}${encodeGift(level)}`
