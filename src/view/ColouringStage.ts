import { type Colouring, colouredZones, potsOf } from '../rules/colouring.ts'
import { spread } from '../rules/regions.ts'
import { Camera } from './camera.ts'
import { gemArt } from './gemArt.ts'
import { type Box, centre, clamp, type Point } from './geometry.ts'
import { listenToGestures } from './gestures.ts'
import { type Layout, layOutBoard } from './layout.ts'
import { paintCard, paintTapes } from './paint.ts'
import { ZoneLayer, type ZoneLook } from './ZoneLayer.ts'

const PER_CELL = 9
const LONGEST_SPREAD = 650
const SHAKE = 380
const LEAST_RING = 15
const LARGEST_RING = 40
/** How far from a zone a finger may land, in cells. A mystery is stricter, since a wrong zone costs a star. */
const REACH = { guided: 1.6, mystery: 1 }

interface Spread {
  cells: readonly number[]
  start: number
  duration: number
  done: number
}

interface Shake {
  zone: number
  colour: number
  start: number
}

/** Draws a colouring and animates what the rules have already decided. */
export class ColouringStage {
  onTouch: (zone: number, cell: number) => void = () => {}
  /** Called while a colour gains cells. */
  onLanded: () => void = () => {}
  /** Called each time the last spreading colour has filled its zone. */
  onSettled: () => void = () => {}

  private readonly context: CanvasRenderingContext2D
  private readonly camera = new Camera()
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  private readonly resizing: ResizeObserver
  private readonly stopGestures: () => void
  private readonly layer: ZoneLayer
  private readonly outlines = new Map<number, Path2D>()
  private layout: Pick<Layout, 'window' | 'board' | 'cell'>
  private density = 1
  private chosen = 0
  private coloured: boolean[] = []
  private spreads: Spread[] = []
  private shake: Shake | null = null
  private hinted: number | null = null
  private frame = 0
  private lastTime = performance.now()

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private colouring: Colouring,
    private readonly symbols: boolean,
  ) {
    const { picture, map } = colouring
    this.context = canvas.getContext('2d')!
    this.layer = new ZoneLayer(picture, map, gemArt(picture.palette, false), this.camera)
    this.layout = layOutBoard(1, 1, picture)
    this.show(colouring)
    this.resizing = new ResizeObserver(() => this.resize())
    this.resizing.observe(canvas)
    this.resize()
    this.stopGestures = listenToGestures(canvas, {
      tap: (at) => this.tap(at),
      pan: (x, y) => this.camera.pan(x, y, this.layout.window),
      zoom: (factor, around) => this.camera.zoom(factor, around, this.layout.window),
    })
    // Labels drawn before the font is there would keep the fallback one.
    document.fonts.ready.then(() => this.dress())
    this.frame = requestAnimationFrame(this.draw)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.resizing.disconnect()
    this.stopGestures()
  }

  /** Shows a position at once, without any animation. */
  show(colouring: Colouring) {
    this.accept(colouring)
    this.spreads = []
    this.shake = null
    this.hinted = null
    this.layer.show(colouring.map.zoneOf.map((zone) => this.coloured[zone]!))
    this.dress()
  }

  choose(colour: number) {
    this.chosen = colour
    this.hinted = null
    this.dress()
  }

  /** Spreads the colour of a zone from the cell that was touched. */
  fill(colouring: Colouring, zone: number, from: number) {
    this.accept(colouring)
    this.hinted = null
    const { zoneOf } = colouring.map
    const cells = spread(colouring.picture, from, (cell) => zoneOf[cell] === zone)
    const duration = this.calm ? 0 : Math.min(LONGEST_SPREAD, cells.length * PER_CELL)
    this.spreads.push({ cells, start: this.lastTime, duration, done: 0 })
  }

  refuse(zone: number, colour: number) {
    this.shake = { zone, colour, start: this.lastTime }
  }

  /** Points at a zone, and brings it into sight. */
  hint(zone: number) {
    this.hinted = zone
    const { window } = this.layout
    const { x, y } = centre(this.roomBox(zone))
    const margin = LEAST_RING * 2
    const wantedX = clamp(x, window.x + margin, window.x + window.width - margin)
    const wantedY = clamp(y, window.y + margin, window.y + window.height - margin)
    this.camera.pan(wantedX - x, wantedY - y, window)
  }

  private accept(colouring: Colouring) {
    this.colouring = colouring
    this.coloured = colouredZones(colouring)
  }

  private dress() {
    const { variant, map } = this.colouring
    const pot = potsOf(this.colouring)[this.chosen]!
    this.layer.dress(
      map.zones.map(({ colour, cells }, zone): ZoneLook => {
        const isEmpty = !this.coloured[zone]
        if (variant === 'guided') {
          const symbol = this.symbols && isEmpty ? colour : null
          return { label: `${colour + 1}`, everywhere: true, symbol, lit: isEmpty && colour === this.chosen, faded: false }
        }
        const label = cells.length > 1 ? `${cells.length}` : null
        return {
          label,
          everywhere: !isEmpty,
          symbol: this.symbols && !isEmpty ? colour : null,
          lit: false,
          faded: isEmpty && cells.length > pot,
        }
      }),
    )
  }

  private tap(at: Point) {
    const { window, cell: size } = this.layout
    const { width, height } = this.colouring.picture
    const { zones, zoneOf } = this.colouring.map
    const point = this.camera.toBoard(at, window)
    const x = point.x / size
    const y = point.y / size
    if (x < 0 || y < 0 || x >= width || y >= height) return

    const nearest = (accepts: (zone: number) => boolean) => {
      let best: number | null = null
      let bestGap = REACH[this.colouring.variant]
      zoneOf.forEach((zone, cell) => {
        const gap = Math.hypot(x - (cell % width) - 0.5, y - Math.floor(cell / width) - 0.5)
        if (gap >= bestGap || this.coloured[zone] || !accepts(zone)) return
        best = cell
        bestGap = gap
      })
      return best
    }
    const under = Math.floor(y) * width + Math.floor(x)
    const wanted = this.colouring.variant === 'guided' ? nearest((zone) => zones[zone]!.colour === this.chosen) : null
    const cell = wanted ?? (this.coloured[zoneOf[under]!] ? nearest(() => true) : under)
    if (cell !== null) this.onTouch(zoneOf[cell]!, cell)
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas
    const density = Math.min(3, devicePixelRatio)
    this.density = density
    this.canvas.width = clientWidth * density
    this.canvas.height = clientHeight * density
    this.context.setTransform(density, 0, 0, density, 0, 0)
    this.layout = layOutBoard(clientWidth, clientHeight, this.colouring.picture)
    this.camera.pan(0, 0, this.layout.window)
    this.layer.resize(this.layout, density)
    // Resizing wipes the canvas after the frame was drawn: without this it would flash.
    this.paint(this.lastTime)
  }

  private advance(time: number) {
    if (this.spreads.length === 0) return
    let landed = false
    for (const current of this.spreads) {
      const share = current.duration === 0 ? 1 : Math.min(1, Math.max(0, (time - current.start) / current.duration))
      const reached = Math.ceil(share * current.cells.length)
      for (; current.done < reached; current.done++) {
        this.layer.colour(current.cells[current.done]!)
        landed = true
      }
    }
    if (landed) this.onLanded()
    this.spreads = this.spreads.filter(({ done, cells }) => done < cells.length)
    if (this.spreads.length > 0) return
    this.dress()
    this.onSettled()
  }

  private draw = (time: number) => {
    this.frame = requestAnimationFrame(this.draw)
    this.advance(time)
    this.lastTime = time
    this.paint(time)
  }

  private paint(time: number) {
    const { context, canvas, density, layer } = this
    const { window } = this.layout
    context.clearRect(0, 0, canvas.width / density, canvas.height / density)
    paintCard(context, window)
    layer.refresh()
    context.save()
    context.beginPath()
    context.roundRect(window.x, window.y, window.width, window.height, 8)
    context.clip()
    // On whole pixels, or the copy would be blurred.
    const left = Math.round(window.x * density) / density
    const top = Math.round(window.y * density) / density
    context.drawImage(layer.canvas, left, top, layer.canvas.width / density, layer.canvas.height / density)
    this.paintShake(time)
    this.paintHint(time)
    context.restore()
    paintTapes(context, window)
  }

  private paintShake(time: number) {
    if (!this.shake) return
    const { zone, colour, start } = this.shake
    const age = (time - start) / SHAKE
    if (age >= 1) {
      this.shake = null
      return
    }
    const shift = this.calm ? 0 : Math.sin(age * Math.PI * 6) * 5 * (1 - age)
    this.paintZone(zone, this.colouring.picture.palette[colour]!, 0.8 * (1 - age), shift)
  }

  private paintHint(time: number) {
    if (this.hinted === null) return
    const pulse = this.calm ? 1 : 0.5 + 0.5 * Math.sin(time / 180)
    this.paintZone(this.hinted, '#ff4f94', 0.15 + pulse * 0.35)
    const box = this.roomBox(this.hinted)
    const { x, y } = centre(box)
    const { context } = this
    context.strokeStyle = '#ff4f94'
    context.lineWidth = 3
    context.beginPath()
    context.arc(x, y, clamp(box.width * 0.7, LEAST_RING, LARGEST_RING) + pulse * 5, 0, Math.PI * 2)
    context.stroke()
  }

  private paintZone(zone: number, colour: string, alpha: number, shift = 0) {
    const { context, camera } = this
    const { window, cell } = this.layout
    const origin = camera.toScreen({ x: 0, y: 0 }, window)
    context.save()
    context.globalAlpha = alpha
    context.fillStyle = colour
    context.translate(origin.x + shift, origin.y)
    context.scale(cell * camera.scale, cell * camera.scale)
    context.fill(this.outlineOf(zone))
    context.restore()
  }

  private outlineOf(zone: number) {
    const known = this.outlines.get(zone)
    if (known) return known
    const { width } = this.colouring.picture
    const outline = new Path2D()
    for (const cell of this.colouring.map.zones[zone]!.cells) outline.rect(cell % width, Math.floor(cell / width), 1.01, 1.01)
    this.outlines.set(zone, outline)
    return outline
  }

  private roomBox(zone: number): Box {
    const { window, cell } = this.layout
    const room = this.layer.room(zone)
    const corner = this.camera.toScreen({ x: room.x * cell, y: room.y * cell }, window)
    const side = room.width * cell * this.camera.scale
    return { ...corner, width: side, height: side }
  }
}
