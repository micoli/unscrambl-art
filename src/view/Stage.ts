import { EMPTY, type GameState, isLiftable, type TouchResult } from '../rules/game.ts'
import type { Picture } from '../rules/level.ts'
import { Camera } from './camera.ts'
import { type GemArt, gemArt } from './gemArt.ts'
import { type Box, centre, type Point } from './geometry.ts'
import { listenToGestures } from './gestures.ts'
import { type Layout, layOut } from './layout.ts'
import { paintBacking, paintBelt, paintCard, paintHint, paintHollow, paintLoad, paintSparkle, paintTapes } from './paint.ts'
import type { Sprite } from './Sprite.ts'
import { paintSymbol } from './symbols.ts'
import { Track } from './track.ts'

const LAP = 4000
const FLIGHT = 420
const STAGGER = 22
const SPARKLE = 420
const TENSE_SHARE = 0.8
/** How far from a gem a finger may land, in cells. */
const REACH = 1.6

interface Sparkle {
  cell: number
  start: number
}

const eased = (share: number) => share * share * (3 - 2 * share)

/** Draws the level and animates what the rules have already decided. */
export class Stage {
  onTouch: (cell: number) => void = () => {}
  /** Called when gems reach their home, once for all those arriving together. */
  onLanded: () => void = () => {}
  /** Called each time the last travelling gem has arrived. */
  onSettled: () => void = () => {}

  private readonly context: CanvasRenderingContext2D
  private readonly camera = new Camera()
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  private readonly resizing: ResizeObserver
  private readonly stopGestures: () => void
  private readonly art: GemArt[]
  private layout: Layout
  private track: Track
  private state: GameState = { gems: [], belt: [] }
  private capacity = 1
  private sprites: Sprite[] = []
  private slots: (Sprite | null)[] = []
  private sparkles: Sparkle[] = []
  private hinted: readonly number[] = []
  private busy = false
  private frame = 0
  private lastTime = performance.now()

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly picture: Picture,
    private readonly symbols: boolean,
  ) {
    this.context = canvas.getContext('2d')!
    this.art = gemArt(picture.palette, symbols)
    this.layout = layOut(1, 1, picture)
    this.track = new Track(this.layout.belt, this.layout.band)
    this.resizing = new ResizeObserver(() => this.resize())
    this.resizing.observe(canvas)
    this.resize()
    this.stopGestures = listenToGestures(canvas, {
      tap: (at) => this.tap(at),
      pan: (x, y) => this.camera.pan(x, y, this.layout.window),
      zoom: (factor, around) => this.camera.zoom(factor, around, this.layout.window),
    })
    this.frame = requestAnimationFrame(this.draw)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.resizing.disconnect()
    this.stopGestures()
  }

  /** Shows a position at once, without any animation. */
  show(state: GameState, capacity: number) {
    this.state = state
    this.capacity = capacity
    this.hinted = []
    this.sparkles = []
    this.busy = false
    this.slots = new Array(capacity).fill(null)
    const onBoard = state.gems.flatMap((colour, cell): Sprite[] => (colour === EMPTY ? [] : [{ colour, cell, slot: null, flight: null }]))
    const onBelt = state.belt.map((colour, slot): Sprite => ({ colour, cell: null, slot, flight: null }))
    for (const sprite of onBelt) this.slots[sprite.slot!] = sprite
    this.sprites = [...onBoard, ...onBelt]
  }

  animate({ state, lifted, placed }: TouchResult) {
    const now = performance.now()
    this.hinted = []
    this.busy = true
    this.releaseAll(now)

    const byCell = new Map(this.sprites.map((sprite) => [sprite.cell, sprite]))
    lifted.forEach((cell, index) => {
      const sprite = byCell.get(cell)!
      const start = now + (this.calm ? 0 : index * STAGGER)
      sprite.flight = { from: this.position(sprite, now), start, duration: FLIGHT }
      sprite.cell = null
      sprite.slot = this.freeSlot(start + FLIGHT)
      this.slots[sprite.slot] = sprite
    })
    const waiting = this.sprites.filter((sprite) => sprite.cell === null)
    for (const { cell, colour } of placed) waiting.find((sprite) => sprite.cell === null && sprite.colour === colour)!.cell = cell
    this.state = state
  }

  /** Points at the gems the next touch should lift, starting with the one to touch. */
  hint(cells: readonly number[]) {
    this.hinted = cells
  }

  /** Gems on their way home leave the belt at once, so that a fast player never waits. */
  private releaseAll(now: number) {
    for (const sprite of this.sprites) if (sprite.slot !== null && sprite.cell !== null) this.release(sprite, now)
  }

  private release(sprite: Sprite, now: number) {
    sprite.flight = { from: this.position(sprite, now), start: now, duration: FLIGHT }
    this.slots[sprite.slot!] = null
    sprite.slot = null
  }

  private freeSlot(arrival: number) {
    const { length, entrance } = this.track
    let best = 0
    let bestGap = Number.POSITIVE_INFINITY
    this.slots.forEach((occupant, slot) => {
      if (occupant) return
      const gap = Math.abs(this.slotDistance(slot, arrival) - entrance)
      const around = Math.min(gap, length - gap)
      if (around >= bestGap) return
      best = slot
      bestGap = around
    })
    return best
  }

  private slotDistance(slot: number, time: number) {
    const turned = this.calm ? 0 : time / LAP
    return ((slot / this.capacity + turned) % 1) * this.track.length
  }

  private cellBox(cell: number): Box {
    const { board, cell: size, window } = this.layout
    const corner = { x: (cell % this.picture.width) * size, y: Math.floor(cell / this.picture.width) * size }
    const scaled = size * this.camera.scale
    return { ...this.camera.toScreen(corner, { ...window, x: board.x, y: board.y }), width: scaled, height: scaled }
  }

  private goal(sprite: Sprite, time: number): Point {
    return sprite.slot === null ? centre(this.cellBox(sprite.cell!)) : this.track.at(this.slotDistance(sprite.slot, time))
  }

  private position(sprite: Sprite, time: number): Point {
    const goal = this.goal(sprite, time)
    if (!sprite.flight) return goal
    const { from, start, duration } = sprite.flight
    const share = eased(Math.min(1, Math.max(0, (time - start) / duration)))
    const lift = Math.sin(share * Math.PI) * 26
    return { x: from.x + (goal.x - from.x) * share, y: from.y + (goal.y - from.y) * share - lift }
  }

  private tap(at: Point) {
    const { window, cell: size } = this.layout
    const { x, y } = this.camera.toBoard(at, window)
    let nearest: number | null = null
    let nearestGap = REACH
    this.state.gems.forEach((_, cell) => {
      const gap = Math.hypot(x / size - (cell % this.picture.width) - 0.5, y / size - Math.floor(cell / this.picture.width) - 0.5)
      if (gap >= nearestGap || !isLiftable(this.picture, this.state.gems, cell)) return
      nearest = cell
      nearestGap = gap
    })
    if (nearest !== null) this.onTouch(nearest)
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas
    const density = Math.min(3, devicePixelRatio)
    this.canvas.width = clientWidth * density
    this.canvas.height = clientHeight * density
    this.context.setTransform(density, 0, 0, density, 0, 0)
    this.layout = layOut(clientWidth, clientHeight, this.picture)
    this.track = new Track(this.layout.belt, this.layout.band)
    this.camera.pan(0, 0, this.layout.window)
  }

  /** Advances the travels, and reports the moment the last one ends. */
  private advance(time: number) {
    let travelling = false
    let landed = false
    for (const sprite of this.sprites) {
      if (sprite.flight && time >= sprite.flight.start + sprite.flight.duration) {
        sprite.flight = null
        if (sprite.slot === null) {
          this.sparkles.push({ cell: sprite.cell!, start: time })
          landed = true
        }
      }
      if (sprite.slot !== null && sprite.cell !== null && !sprite.flight && this.atExit(sprite.slot, time)) this.release(sprite, time)
      travelling ||= sprite.flight !== null || (sprite.slot !== null && sprite.cell !== null)
    }
    this.sparkles = this.sparkles.filter(({ start }) => time - start < SPARKLE)
    if (landed) this.onLanded()
    if (!this.busy || travelling) return
    this.busy = false
    this.onSettled()
  }

  private atExit(slot: number, time: number) {
    return this.calm || this.slotDistance(slot, time) < this.slotDistance(slot, this.lastTime)
  }

  private draw = () => {
    this.frame = requestAnimationFrame(this.draw)
    const time = performance.now()
    this.advance(time)
    this.lastTime = time

    const { context } = this
    const { window, belt, band } = this.layout
    context.clearRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight)
    paintCard(context, window)
    context.save()
    context.beginPath()
    context.roundRect(window.x, window.y, window.width, window.height, 8)
    context.clip()
    this.drawBoard(time)
    context.restore()
    paintTapes(context, window)

    const tense = this.state.belt.length >= this.capacity * TENSE_SHARE
    paintBelt(context, this.track, this.calm ? 0 : (time / LAP) * this.track.length, tense)
    paintLoad(context, belt, band, this.state.belt.length, this.capacity, tense)
    this.drawTravellers(time)
  }

  private drawBoard(time: number) {
    const { context, picture } = this
    const vacant = new Set(picture.backings.keys())
    const resting = this.sprites.filter((sprite) => sprite.slot === null && !sprite.flight)
    for (const sprite of resting) vacant.delete(sprite.cell!)

    picture.backings.forEach((colour, cell) => paintBacking(context, picture.palette[colour]!, this.cellBox(cell)))
    for (const cell of vacant) this.drawVacant(cell)
    for (const { colour, cell } of resting) {
      const box = this.cellBox(cell!)
      if (colour === picture.backings[cell!]) {
        context.drawImage(this.art[colour]!.home, box.x, box.y, box.width + 0.5, box.height + 0.5)
        continue
      }
      this.drawLoose(colour, cell!, box)
    }
    for (const { cell, start } of this.sparkles) {
      const box = this.cellBox(cell)
      paintSparkle(context, centre(box), box.width, (time - start) / SPARKLE)
    }
    const [touched] = this.hinted
    if (touched === undefined) return
    paintHint(
      context,
      this.hinted.map((cell) => this.cellBox(cell)),
      this.cellBox(touched),
      time,
    )
  }

  private drawVacant(cell: number) {
    const box = this.cellBox(cell)
    if (!this.symbols) return paintHollow(this.context, box)
    const { x, y } = centre(box)
    paintSymbol(this.context, this.picture.backings[cell]!, this.picture.palette, x, y, box.width * 0.5)
  }

  private drawLoose(colour: number, cell: number, box: Box) {
    const { context } = this
    if (!this.symbols) {
      const inset = box.width * 0.09
      return context.drawImage(this.art[colour]!.loose, box.x + inset, box.y + inset, box.width - 2 * inset, box.height - 2 * inset)
    }
    // The gem leaves a corner free, where the backing shows its own symbol.
    context.drawImage(this.art[colour]!.loose, box.x + box.width * 0.02, box.y + box.width * 0.02, box.width * 0.74, box.height * 0.74)
    const corner = box.width * 0.82
    paintSymbol(context, this.picture.backings[cell]!, this.picture.palette, box.x + corner, box.y + corner, box.width * 0.3)
  }

  private drawTravellers(time: number) {
    const boardSize = this.layout.cell * this.camera.scale * 0.82
    const beltSize = Math.min(this.track.band * 0.7, this.layout.cell * 1.1, (this.track.length / this.capacity) * 1.25)
    for (const sprite of this.sprites) {
      if (sprite.slot === null && !sprite.flight) continue
      const { x, y } = this.position(sprite, time)
      const share = sprite.flight ? Math.min(1, Math.max(0, (time - sprite.flight.start) / sprite.flight.duration)) : 1
      const [from, to] = sprite.slot === null ? [beltSize, boardSize] : [boardSize, beltSize]
      const size = from + (to - from) * share
      this.context.drawImage(this.art[sprite.colour]!.loose, x - size / 2, y - size / 2, size, size)
    }
  }
}
