export interface Point {
  x: number
  y: number
}

export interface Box extends Point {
  width: number
  height: number
}

export const centre = (box: Box): Point => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 })

export const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))
