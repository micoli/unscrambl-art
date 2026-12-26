import { EMPTY } from '../rules/game.ts'
import type { Picture } from '../rules/level.ts'
import type { Camera } from './camera.ts'
import { lighter } from './colour.ts'
import type { GemArt } from './gemArt.ts'
import { type Box, centre, type Point } from './geometry.ts'
import type { Layout } from './layout.ts'
import { paintHollow } from './paint.ts'
import { paintSymbol } from './symbols.ts'

const ORIGIN: Point = { x: 0, y: 0 }

/** The gems at rest, painted once and touched up cell by cell, since they are far too many to paint at every frame. */
export class BoardLayer {
  readonly canvas = document.createElement('canvas')
  private readonly context = this.canvas.getContext('2d')!
  private readonly backings: readonly string[]
  private gems: number[]
  private size = 1
  private density = 1
  private paintedView = ''

  constructor(
    private readonly picture: Picture,
    private readonly art: readonly GemArt[],
    private readonly symbols: boolean,
    private readonly camera: Camera,
  ) {
    this.backings = picture.palette.map((colour) => lighter(colour, 0.22))
    this.gems = picture.backings.map(() => EMPTY)
  }

  resize({ window, cell }: Layout, density: number) {
    this.canvas.width = Math.max(1, Math.round(window.width * density))
    this.canvas.height = Math.max(1, Math.round(window.height * density))
    this.size = cell
    this.density = density
    this.paintedView = ''
  }

  show(gems: readonly number[]) {
    this.gems = [...gems]
    this.paintedView = ''
  }

  place(cell: number, colour: number) {
    this.gems[cell] = colour
    this.paint(cell)
  }

  /** Paints everything again, only if the camera moved or the board changed as a whole. */
  refresh() {
    const { x, y } = this.camera.toScreen(ORIGIN, ORIGIN)
    const view = `${x} ${y} ${this.camera.scale}`
    if (view === this.paintedView) return
    this.paintedView = view
    this.gems.forEach((_, cell) => this.paint(cell))
  }

  private paint(cell: number) {
    const box = this.box(cell)
    if (box.x >= this.canvas.width || box.y >= this.canvas.height || box.x + box.width <= 0 || box.y + box.height <= 0) return
    const { context } = this
    const colour = this.gems[cell]!
    const backing = this.picture.backings[cell]!
    if (colour === backing) return context.drawImage(this.art[colour]!.home, box.x, box.y, box.width, box.height)
    context.fillStyle = this.backings[backing]!
    context.fillRect(box.x, box.y, box.width, box.height)
    if (colour === EMPTY) return this.paintVacant(backing, box)
    this.paintLoose(colour, backing, box)
  }

  private paintVacant(backing: number, box: Box) {
    if (!this.symbols) return paintHollow(this.context, box)
    const { x, y } = centre(box)
    paintSymbol(this.context, backing, this.picture.palette, x, y, box.width * 0.5)
  }

  private paintLoose(colour: number, backing: number, box: Box) {
    const { context } = this
    const { loose } = this.art[colour]!
    if (!this.symbols) {
      const inset = box.width * 0.09
      return context.drawImage(loose, box.x + inset, box.y + inset, box.width - 2 * inset, box.height - 2 * inset)
    }
    // The gem leaves a corner free, where the backing shows its own symbol.
    context.drawImage(loose, box.x + box.width * 0.02, box.y + box.width * 0.02, box.width * 0.74, box.height * 0.74)
    const corner = box.width * 0.82
    paintSymbol(context, backing, this.picture.palette, box.x + corner, box.y + corner, box.width * 0.3)
  }

  /** Edges fall on whole pixels, so that a cell can be painted again without a trace on its neighbours. */
  private box(cell: number): Box {
    const { size, density } = this
    const column = cell % this.picture.width
    const row = Math.floor(cell / this.picture.width)
    const from = this.camera.toScreen({ x: column * size, y: row * size }, ORIGIN)
    const to = this.camera.toScreen({ x: (column + 1) * size, y: (row + 1) * size }, ORIGIN)
    const x = Math.round(from.x * density)
    const y = Math.round(from.y * density)
    return { x, y, width: Math.round(to.x * density) - x, height: Math.round(to.y * density) - y }
  }
}
