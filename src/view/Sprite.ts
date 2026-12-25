import type { Point } from './geometry.ts'

export interface Flight {
  from: Point
  start: number
  duration: number
}

/** A gem as it is seen, which may lag behind the rules while it travels. */
export interface Sprite {
  colour: number
  cell: number | null
  slot: number | null
  flight: Flight | null
}
