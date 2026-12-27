import type { Picture } from '../rules/level.ts'
import type { ZoneMap } from '../rules/zones.ts'
import type { Camera } from './camera.ts'
import { cellPixels } from './cellPixels.ts'
import { lighter } from './colour.ts'
import type { GemArt } from './gemArt.ts'
import { type Box, centre, type Point } from './geometry.ts'
import type { Layout } from './layout.ts'
import { paintSymbol } from './symbols.ts'
import { zoneRooms } from './zoneRooms.ts'

const ORIGIN: Point = { x: 0, y: 0 }
const PAPER = '#fffafd'
const FADED_PAPER = '#eee3f1'
const EDGE = '#b394c2'
const LIT_EDGE = '#e8528f'
const INK = '#6b4a7d'
const FADED_INK = '#bda9c7'
const LARGEST_LABEL = 26
const SMALLEST_LABEL = 7

export interface ZoneLook {
  /** Written in the zone while it is empty; a symbol replaces it when it says which colour to use. */
  label: string | null
  /** Written in every part of a zone joined by its corners, instead of the largest only. */
  everywhere: boolean
  symbol: number | null
  /** Shown as calling for the chosen colour. */
  lit: boolean
  /** Shown as out of reach of the chosen colour. */
  faded: boolean
}

/** The zones, painted once and touched up cell by cell while a colour spreads. */
export class ZoneLayer {
  readonly canvas = document.createElement('canvas')
  private readonly context = this.canvas.getContext('2d')!
  private readonly rooms: readonly (readonly Box[])[]
  private readonly tints: readonly string[]
  private coloured: boolean[]
  private looks: readonly ZoneLook[] = []
  private size = 1
  private density = 1
  private paintedView = ''

  constructor(
    private readonly picture: Picture,
    private readonly map: ZoneMap,
    private readonly art: readonly GemArt[],
    private readonly camera: Camera,
  ) {
    this.rooms = zoneRooms(picture, map)
    this.tints = picture.palette.map((colour) => lighter(colour, 0.6))
    this.coloured = picture.backings.map(() => false)
  }

  resize({ window, cell }: Pick<Layout, 'window' | 'cell'>, density: number) {
    this.canvas.width = Math.max(1, Math.round(window.width * density))
    this.canvas.height = Math.max(1, Math.round(window.height * density))
    this.size = cell
    this.density = density
    this.paintedView = ''
  }

  show(coloured: readonly boolean[]) {
    this.coloured = [...coloured]
    this.paintedView = ''
  }

  dress(looks: readonly ZoneLook[]) {
    this.looks = looks
    this.paintedView = ''
  }

  colour(cell: number) {
    this.coloured[cell] = true
    this.paint(cell)
  }

  /** Where the label of a zone goes, in cells. */
  room(zone: number) {
    return this.rooms[zone]![0]!
  }

  /** Paints everything again, only if the camera moved or the zones changed as a whole. */
  refresh() {
    const { x, y } = this.camera.toScreen(ORIGIN, ORIGIN)
    const view = `${x} ${y} ${this.camera.scale}`
    if (view === this.paintedView) return
    this.paintedView = view
    this.coloured.forEach((_, cell) => this.paint(cell))
    this.map.zones.forEach((_, zone) => this.paintLabels(zone))
  }

  private paint(cell: number) {
    const box = cellPixels(this.camera, cell, this.picture.width, this.size, this.density)
    if (this.isOutside(box)) return
    const { context } = this
    const backing = this.picture.backings[cell]!
    if (this.coloured[cell]) return context.drawImage(this.art[backing]!.home, box.x, box.y, box.width, box.height)
    const look = this.looks[this.map.zoneOf[cell]!]
    context.fillStyle = this.paperOf(cell)
    context.fillRect(box.x, box.y, box.width, box.height)
    this.paintEdges(cell, box, look?.lit ?? false)
    this.paintPassages(cell, box)
  }

  private paperOf(cell: number) {
    const look = this.looks[this.map.zoneOf[cell]!]
    if (look?.lit) return this.tints[this.picture.backings[cell]!]!
    return look?.faded ? FADED_PAPER : PAPER
  }

  /** Opens the corners through which a zone goes on, or its parts would look like zones of their own. */
  private paintPassages(cell: number, box: Box) {
    const { context } = this
    const { width } = this.picture
    const { zoneOf } = this.map
    const side = Math.max(2, Math.round(box.width * 0.2))
    for (const across of [-1, 1]) {
      const column = (cell % width) + across
      if (column < 0 || column >= width) continue
      for (const down of [-1, 1]) {
        const beside = cell + across
        const facing = cell + down * width
        const corner = facing + across
        const goesOn = zoneOf[corner] === zoneOf[cell] && zoneOf[beside] !== zoneOf[cell] && zoneOf[facing] !== zoneOf[cell]
        const letsThrough = zoneOf[beside] === zoneOf[facing] && ![zoneOf[cell], zoneOf[corner]].includes(zoneOf[beside])
        if (!goesOn && !(letsThrough && !this.coloured[beside])) continue
        context.fillStyle = this.paperOf(goesOn ? cell : beside)
        const x = across < 0 ? box.x : box.x + box.width - side
        const y = down < 0 ? box.y : box.y + box.height - side
        context.fillRect(x, y, side, side)
      }
    }
  }

  /** Each empty cell draws its own side of an edge, and so never paints over its neighbours. */
  private paintEdges(cell: number, box: Box, lit: boolean) {
    const { context } = this
    const { width, height } = this.picture
    const { zoneOf } = this.map
    const column = cell % width
    const row = Math.floor(cell / width)
    const differs = (other: number, inside: boolean) => !inside || zoneOf[other] !== zoneOf[cell]
    const thickness = Math.max(1, Math.round(box.width * (lit ? 0.12 : 0.07)))
    context.fillStyle = lit ? LIT_EDGE : EDGE
    if (differs(cell - 1, column > 0)) context.fillRect(box.x, box.y, thickness, box.height)
    if (differs(cell + 1, column < width - 1)) context.fillRect(box.x + box.width - thickness, box.y, thickness, box.height)
    if (differs(cell - width, row > 0)) context.fillRect(box.x, box.y, box.width, thickness)
    if (differs(cell + width, row < height - 1)) context.fillRect(box.x, box.y + box.height - thickness, box.width, thickness)
  }

  private paintLabels(zone: number) {
    const look = this.looks[zone]
    if (!look) return
    const rooms = this.rooms[zone]!
    for (const room of look.everywhere ? rooms : rooms.slice(0, 1)) this.paintLabel(zone, look, this.roomPixels(room))
  }

  private paintLabel(zone: number, look: ZoneLook, box: Box) {
    if (this.isOutside(box)) return
    const { x, y } = centre(box)
    const largest = LARGEST_LABEL * this.density
    if (look.symbol !== null) {
      return paintSymbol(this.context, look.symbol, this.symbolGround(zone), x, y, Math.min(box.width * 0.62, largest))
    }
    if (!look.label || this.coloured[this.map.zones[zone]!.cells[0]!]) return
    const size = Math.min(box.width * 0.8, (box.width * 0.88) / (look.label.length * 0.6), largest)
    if (size < SMALLEST_LABEL * this.density) return
    this.context.fillStyle = look.faded ? FADED_INK : INK
    this.context.font = `600 ${size}px "Fredoka Variable", sans-serif`
    this.context.textAlign = 'center'
    this.context.textBaseline = 'middle'
    this.context.fillText(look.label, x, y + size * 0.05)
  }

  /** The palette a symbol is inked for: the colours themselves, or paper while the zone is empty. */
  private symbolGround(zone: number) {
    const isColoured = this.coloured[this.map.zones[zone]!.cells[0]!]
    return isColoured ? this.picture.palette : this.picture.palette.map(() => PAPER)
  }

  private roomPixels(room: Box): Box {
    const { size, density } = this
    const corner = this.camera.toScreen({ x: room.x * size, y: room.y * size }, ORIGIN)
    const side = room.width * size * this.camera.scale * density
    return { x: corner.x * density, y: corner.y * density, width: side, height: side }
  }

  private isOutside({ x, y, width, height }: Box) {
    return x >= this.canvas.width || y >= this.canvas.height || x + width <= 0 || y + height <= 0
  }
}
