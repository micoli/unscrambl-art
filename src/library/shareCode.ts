import type { Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'

const VERSION = 1
const HEADER = 6
/** A byte of the header that no longer means anything, kept so that older codes still open. */
const UNUSED = 0
const BITS = 3
const MOST_COLOURS = 2 ** BITS
const LARGEST_SIDE = 48

export interface Gift {
  picture: Picture
  wishes: Wishes
}

const toText = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')

const toBytes = (text: string) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (letter) => letter.charCodeAt(0))

/** The picture alone, a few hundred letters. Whoever receives it gets a scramble of their own, proved on their device. */
export const encodeGift = ({ picture, wishes }: Gift) => {
  const { width, height, palette, backings } = picture
  const packed = new Uint8Array(Math.ceil((backings.length * BITS) / 8))
  backings.forEach((backing, cell) => {
    for (let bit = 0; bit < BITS; bit++) {
      const at = cell * BITS + bit
      if (backing & (1 << bit)) packed[at >> 3]! |= 1 << (at & 7)
    }
  })
  const colours = palette.flatMap((colour) => [1, 3, 5].map((start) => Number.parseInt(colour.slice(start, start + 2), 16)))
  return toText(new Uint8Array([VERSION, width, height, palette.length, wishes.capacity, UNUSED, ...colours, ...packed]))
}

/** Null for anything that is not a whole, playable picture. */
export const decodeGift = (text: string): Gift | null => {
  let bytes: Uint8Array
  try {
    bytes = toBytes(text)
  } catch {
    return null
  }
  if (bytes.length < HEADER) return null
  const [version, width, height, count, capacity] = [...bytes.subarray(0, HEADER)] as [number, number, number, number, number]
  const cells = width * height
  const start = HEADER + count * 3
  if (version !== VERSION || count < 2 || count > MOST_COLOURS || capacity === 0) return null
  if (width < 2 || height < 2 || width > LARGEST_SIDE || height > LARGEST_SIDE) return null
  if (bytes.length !== start + Math.ceil((cells * BITS) / 8)) return null

  const palette = Array.from(
    { length: count },
    (_, colour) =>
      `#${[...bytes.subarray(HEADER + colour * 3, HEADER + colour * 3 + 3)].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`,
  )
  const backings = Array.from({ length: cells }, (_, cell) => {
    let backing = 0
    for (let bit = 0; bit < BITS; bit++) {
      const at = cell * BITS + bit
      if (bytes[start + (at >> 3)]! & (1 << (at & 7))) backing |= 1 << bit
    }
    return backing
  })
  if (new Set(backings).size < 2 || Math.max(...backings) >= count) return null
  return { picture: { width, height, palette, backings }, wishes: { capacity } }
}
