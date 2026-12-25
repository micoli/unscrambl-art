import { execFileSync } from 'node:child_process'
import { gap, toLab } from '../src/photo/oklab.ts'
import { nearest, paletteOf } from '../src/photo/palette.ts'
import { pictureOf } from '../src/photo/toPicture.ts'

const COLOURS = 8
/** Panels are framed by white; a line of pixels this white belongs to the frame. */
const WHITE = 246
const FRAME_SHARE = 0.93
const SMALLEST_PANEL = 100
/** Pixels left out around a panel, where JPEG blurs it into the frame. */
const BLEED = 2
const BACKGROUND_GAP = 0.07
const SAME_BACKGROUND = 0.04
/** The narrowest picture, as a share of its other side. */
const SLIMMEST = 0.8
/** From this lightness down, a colour belongs to an outline. */
const OUTLINE = 0.42

const median = (values) => values.sort((a, b) => a - b)[values.length >> 1]

export const readSheet = (path) => {
  const [width, height] = execFileSync('magick', ['identify', '-format', '%w %h', path], { encoding: 'utf8' }).split(' ').map(Number)
  const data = execFileSync('magick', [path, '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 28 })
  return { width, height, data, at: (x, y) => (y * width + x) * 3 }
}

const spans = (length, isFrame) => {
  const found = []
  let start = null
  for (let index = 0; index <= length; index++) {
    const outside = index === length || isFrame(index)
    if (!outside) start ??= index
    if (!outside || start === null) continue
    if (index - start > SMALLEST_PANEL) found.push([start + BLEED, index - BLEED])
    start = null
  }
  return found
}

export const panelsOf = ({ width, height, data, at }) => {
  const isWhite = (x, y) => Math.min(...data.subarray(at(x, y), at(x, y) + 3)) > WHITE
  const share = (length, test) => Array.from({ length }, (_, index) => index).filter(test).length / length
  const columns = spans(width, (x) => share(height, (y) => isWhite(x, y)) > FRAME_SHARE)
  const rows = spans(height, (y) => share(width, (x) => isWhite(x, y)) > FRAME_SHARE)
  return rows.flatMap(([top, bottom]) => columns.map(([left, right]) => ({ left, right, top, bottom })))
}

/** How much the colour changes between each line of pixels and the one before. */
const edges = ({ data, at }, [from, to], [across, end], point) => {
  const strength = new Float64Array(to - from)
  for (let line = from + 1; line < to; line++) {
    for (let other = across; other < end; other++) {
      const here = at(...point(line, other))
      const before = at(...point(line - 1, other))
      const change =
        Math.abs(data[here] - data[before]) + Math.abs(data[here + 1] - data[before + 1]) + Math.abs(data[here + 2] - data[before + 2])
      if (change > 40) strength[line - from] += change
    }
  }
  return strength
}

/** Finds the lines of the hand-drawn grid: about one pitch apart, and on the strongest edges. */
const gridLines = (strength, pitch) => {
  const length = strength.length
  const shortest = Math.max(2, Math.floor(pitch * 0.72))
  const longest = Math.ceil(pitch * 1.28)
  const usual = strength.reduce((sum, value) => sum + value, 0) / length
  const best = new Float64Array(length).fill(Number.NEGATIVE_INFINITY)
  const previous = new Int32Array(length).fill(-1)
  for (let line = 0; line < length; line++) {
    if (line <= longest) best[line] = strength[line] - usual
    for (let step = shortest; step <= longest && step <= line; step++) {
      const score = best[line - step] + strength[line] - usual - usual * 6 * ((step - pitch) / pitch) ** 2 - usual * 0.5
      if (score <= best[line]) continue
      best[line] = score
      previous[line] = line - step
    }
  }
  let last = length - 1
  for (let line = length - longest; line < length; line++) if (best[line] > best[last]) last = line
  const lines = []
  for (let line = last; line >= 0; line = previous[line]) lines.unshift(line)
  const least = pitch * 0.5
  return [...(lines[0] > least ? [0] : []), ...lines, ...(length - lines.at(-1) > least ? [length] : [])]
}

const cellsOf = (sheet, panel, pitch) => {
  const sides = [
    [panel.left, panel.right],
    [panel.top, panel.bottom],
  ]
  const columns = gridLines(
    edges(sheet, sides[0], sides[1], (x, y) => [x, y]),
    pitch,
  )
  const rows = gridLines(
    edges(sheet, sides[1], sides[0], (y, x) => [x, y]),
    pitch,
  )
  const colourOf = (row, column) => {
    const channels = [[], [], []]
    const inset = pitch > 6 ? 2 : 1
    for (let y = panel.top + rows[row] + inset; y < panel.top + rows[row + 1] - inset + 1; y++) {
      for (let x = panel.left + columns[column] + inset; x < panel.left + columns[column + 1] - inset + 1; x++) {
        for (const channel of [0, 1, 2]) channels[channel].push(sheet.data[sheet.at(x, y) + channel])
      }
    }
    return toLab(...channels.map(median))
  }
  return rows.slice(1).map((_, row) => columns.slice(1).map((_, column) => colourOf(row, column)))
}

/** Draws the cells again in a coarser grid. An outline wins with a smaller share than other colours, or it would break up. */
export const coarser = (cells, scale, outlineShare) => {
  const count = (length) => Math.round(length * scale)
  const overlap = (from, to, index) => Math.max(0, Math.min(to, index + 1) - Math.max(from, index))
  const [height, width] = [cells.length, cells[0].length]
  const [rows, columns] = [count(height), count(width)]
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const [top, bottom] = [(row * height) / rows, ((row + 1) * height) / rows]
      const [left, right] = [(column * width) / columns, ((column + 1) * width) / columns]
      const under = []
      for (let y = Math.floor(top); y < bottom; y++) {
        for (let x = Math.floor(left); x < right; x++) {
          if (cells[y]?.[x]) under.push({ colour: cells[y][x], share: overlap(top, bottom, y) * overlap(left, right, x) })
        }
      }
      const area = (bottom - top) * (right - left)
      const dark = under.filter(({ colour }) => colour[0] < OUTLINE)
      if (dark.reduce((sum, { share }) => sum + share, 0) >= area * outlineShare) return dark[0].colour
      const light = dark.length < under.length ? under.filter(({ colour }) => colour[0] >= OUTLINE) : under
      const strangeness = (colour) => light.reduce((sum, other) => sum + gap(colour, other.colour) * other.share, 0)
      return light.reduce((best, { colour }) => (strangeness(colour) < strangeness(best) ? colour : best), light[0].colour)
    }),
  )
}

const backgroundOf = (cells) => {
  const border = cells.flatMap((row, y) => row.filter((_, x) => y === 0 || x === 0 || x === row.length - 1))
  return [0, 1, 2].map((channel) => median(border.map((colour) => colour[channel])))
}

/** Leaves one cell of background around the subject. */
const trimmed = (cells) => {
  const height = cells.length
  const width = cells[0].length
  const background = backgroundOf(cells)
  const isSubject = (colour) => gap(colour, background) > BACKGROUND_GAP
  const rows = cells.flatMap((row, y) => (row.filter(isSubject).length > 1 ? [y] : []))
  const columns = cells[0].flatMap((_, x) => (cells.filter((row) => isSubject(row[x])).length > 1 ? [x] : []))
  const widened = (first, last, limit, other) => {
    let [from, to] = [Math.max(0, first - 1), Math.min(limit, last + 2)]
    while (to - from < Math.ceil(other * SLIMMEST) && (from > 0 || to < limit)) {
      if (from > 0) from--
      if (to < limit && to - from < Math.ceil(other * SLIMMEST)) to++
    }
    return [from, to]
  }
  const tall = rows.at(-1) - rows[0] + 3
  const wide = columns.at(-1) - columns[0] + 3
  const [top, bottom] = widened(rows[0], rows.at(-1), height, wide)
  const [left, right] = widened(columns[0], columns.at(-1), width, tall)
  return cells.slice(top, bottom).map((row) => row.slice(left, right))
}

/** The background keeps a colour of its own, or a pale face would melt into it. */
const painted = (cells, colours, faithful) => {
  const background = backgroundOf(cells)
  const flat = cells.flat().map((colour) => (gap(colour, background) < SAME_BACKGROUND ? background : colour))
  const subject = paletteOf(
    flat.filter((colour) => colour !== background),
    colours - 1,
  )
  const palette = [background, ...subject]
  const settled = flat.map((colour) => (colour === background ? background : subject[nearest(subject, colour)]))
  return pictureOf({ width: cells[0].length, height: cells.length }, settled, palette, faithful ? (own) => own : undefined)
}

/** Panels drawn too finely to be played are drawn again, `side` cells on their longest side. A faithful panel keeps its own colours, even close ones. */
export const cutPanel = (sheet, panel, { pitch, side, outline, colours = COLOURS, faithful = false }) => {
  const cells = trimmed(cellsOf(sheet, panel, pitch))
  return painted(side ? coarser(cells, side / Math.max(cells.length, cells[0].length), outline) : cells, colours, faithful)
}
