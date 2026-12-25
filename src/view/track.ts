import type { Box, Point } from './geometry.ts'

/** The middle line of the belt, a rounded loop walked anticlockwise from the exit, at the top centre. */
export class Track {
  readonly length: number
  /** Where lifted gems land, at the bottom left. */
  readonly entrance: number
  private readonly radius: number
  private readonly line: Box

  constructor(
    belt: Box,
    readonly band: number,
  ) {
    const inset = band / 2 + 4
    this.line = { x: belt.x + inset, y: belt.y + inset, width: belt.width - 2 * inset, height: belt.height - 2 * inset }
    this.radius = Math.min(26, this.line.height / 2)
    const { width, height } = this.line
    this.length = 2 * (width + height) - 8 * this.radius + 2 * Math.PI * this.radius
    this.entrance = width / 2 + height + width * 0.18 - 4 * this.radius + Math.PI * this.radius
  }

  at(distance: number): Point {
    const { x, y, width, height } = this.line
    const { radius } = this
    const across = width - 2 * radius
    const down = height - 2 * radius
    const turn = (Math.PI * radius) / 2
    let left = ((distance % this.length) + this.length) % this.length

    const corner = (centreX: number, centreY: number, from: number): Point => {
      const angle = from - left / radius
      return { x: centreX + Math.cos(angle) * radius, y: centreY + Math.sin(angle) * radius }
    }

    if (left < across / 2) return { x: x + width / 2 - left, y }
    left -= across / 2
    if (left < turn) return corner(x + radius, y + radius, -Math.PI / 2)
    left -= turn
    if (left < down) return { x, y: y + radius + left }
    left -= down
    if (left < turn) return corner(x + radius, y + height - radius, Math.PI)
    left -= turn
    if (left < across) return { x: x + radius + left, y: y + height }
    left -= across
    if (left < turn) return corner(x + width - radius, y + height - radius, Math.PI / 2)
    left -= turn
    if (left < down) return { x: x + width, y: y + height - radius - left }
    left -= down
    if (left < turn) return corner(x + width - radius, y + radius, 0)
    left -= turn
    return { x: x + width - radius - left, y }
  }
}
