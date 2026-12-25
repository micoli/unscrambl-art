const channels = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16))

/** Mixes a #rrggbb colour with another; 0 keeps the first, 1 gives the second. */
export const mix = (colour: string, other: string, share: number) => {
  const to = channels(other)
  const mixed = channels(colour).map((value, index) => Math.round(value + (to[index]! - value) * share))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export const lighter = (colour: string, share: number) => mix(colour, '#ffffff', share)
export const darker = (colour: string, share: number) => mix(colour, '#5b2a5e', share)

const LIGHT = 140

export const inkOn = (colour: string) => {
  const [red, green, blue] = channels(colour) as [number, number, number]
  return 0.299 * red + 0.587 * green + 0.114 * blue > LIGHT ? '#3d1c47' : '#ffffff'
}
