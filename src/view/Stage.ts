import { EMPTY, type GameState, isLiftable, type TouchResult } from '../rules/game.ts'
import type { Picture } from '../rules/level.ts'
import { BoardLayer } from './BoardLayer.ts'
import { Camera } from './camera.ts'
import { type GemArt, gemArt } from './gemArt.ts'
import { type Box, centre, type Point } from './geometry.ts'
import { listenToGestures } from './gestures.ts'
import { type Layout, layOut } from './layout.ts'
import { paintChevrons, paintHint, paintSparkle, paintTapes } from './paint.ts'
import { SceneryLayer } from './SceneryLayer.ts'
import type { Sprite } from './Sprite.ts'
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
  private readonly board: BoardLayer
  private readonly scenery = new SceneryLayer()
  private density = 1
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
    symbols: boolean,
  ) {
    this.context = canvas.getContext('2d')!
    this.art = gemArt(picture.palette, symbols)
    this.board = new BoardLayer(picture, this.art, symbols, this.camera)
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
    this.scenery.dispose()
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
    this.board.show(state.gems)
  }

  animate({ state, lifted, placed }: TouchResult) {
    // The time of the frame on screen, so that travels start exactly where the gems are seen.
    const now = this.lastTime
    this.hinted = []
    this.busy = true
    this.releaseAll(now)

    const byCell = new Map(this.sprites.map((sprite) => [sprite.cell, sprite]))
    lifted.forEach((cell, index) => {
      const sprite = byCell.get(cell)!
      const start = now + (this.calm ? 0 : index * STAGGER)
      sprite.flight = { from: this.position(sprite, now), start, duration: FLIGHT }
      sprite.cell = null
      this.board.place(cell, EMPTY)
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
    this.density = density
    this.canvas.width = clientWidth * density
    this.canvas.height = clientHeight * density
    this.context.setTransform(density, 0, 0, density, 0, 0)
    this.layout = layOut(clientWidth, clientHeight, this.picture)
    this.track = new Track(this.layout.belt, this.layout.band)
    this.camera.pan(0, 0, this.layout.window)
    this.board.resize(this.layout, density)
    this.scenery.resize(this.canvas, density)
    // Resizing wipes the canvas after the frame was drawn: without this it would flash.
    this.paint(this.lastTime)
  }

  /** Advances the travels, and reports the moment the last one ends. */
  private advance(time: number) {
    let travelling = false
    let landed = false
    for (const sprite of this.sprites) {
      if (sprite.flight && time >= sprite.flight.start + sprite.flight.duration) {
        sprite.flight = null
        if (sprite.slot === null) {
          this.board.place(sprite.cell!, sprite.colour)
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

  /** Runs on the time of the frame: the clock read here would vary with the load, and the belt would jerk. */
  private draw = (time: number) => {
    this.frame = requestAnimationFrame(this.draw)
    this.advance(time)
    this.lastTime = time
    this.paint(time)
  }

  private paint(time: number) {
    const { context, canvas, density } = this
    const { window } = this.layout
    const load = this.state.belt.length
    this.scenery.refresh(this.layout, this.track, { load, capacity: this.capacity, tense: load >= this.capacity * TENSE_SHARE })
    context.clearRect(0, 0, canvas.width / density, canvas.height / density)
    context.drawImage(this.scenery.canvas, 0, 0, canvas.width / density, canvas.height / density)
    context.save()
    context.beginPath()
    context.roundRect(window.x, window.y, window.width, window.height, 8)
    context.clip()
    this.drawBoard(time)
    context.restore()
    paintTapes(context, window)
    paintChevrons(context, this.track, this.calm ? 0 : (time / LAP) * this.track.length)
    this.drawTravellers(time)
  }

  private drawBoard(time: number) {
    const { context, density, board } = this
    const { window } = this.layout
    board.refresh()
    // On whole pixels, or the copy would be blurred.
    const left = Math.round(window.x * density) / density
    const top = Math.round(window.y * density) / density
    context.drawImage(board.canvas, left, top, board.canvas.width / density, board.canvas.height / density)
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
