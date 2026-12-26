import { type Box, clamp, type Point } from './geometry.ts'

const CLOSEST = 3.5

/** Zooms into the board without ever showing beyond its edges. */
export class Camera {
  scale = 1
  private offset: Point = { x: 0, y: 0 }

  toScreen(point: Point, window: Point): Point {
    return { x: window.x + (point.x - this.offset.x) * this.scale, y: window.y + (point.y - this.offset.y) * this.scale }
  }

  toBoard(point: Point, window: Box): Point {
    return { x: (point.x - window.x) / this.scale + this.offset.x, y: (point.y - window.y) / this.scale + this.offset.y }
  }

  zoom(factor: number, around: Point, window: Box) {
    const fixed = this.toBoard(around, window)
    this.scale = clamp(this.scale * factor, 1, CLOSEST)
    this.place({ x: fixed.x - (around.x - window.x) / this.scale, y: fixed.y - (around.y - window.y) / this.scale }, window)
  }

  pan(x: number, y: number, window: Box) {
    this.place({ x: this.offset.x - x / this.scale, y: this.offset.y - y / this.scale }, window)
  }

  private place(offset: Point, window: Box) {
    this.offset = {
      x: clamp(offset.x, 0, window.width * (1 - 1 / this.scale)),
      y: clamp(offset.y, 0, window.height * (1 - 1 / this.scale)),
    }
  }
}
