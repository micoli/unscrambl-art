import type { Grid } from '../rules/regions.ts'
import type { Box } from './geometry.ts'

export interface Layout {
  /** Where the board may be drawn; it is clipped to it once zoomed. */
  window: Box
  board: Box
  cell: number
  belt: Box
  /** Width of the band the gems ride on. */
  band: number
}

interface Proportions {
  margin: number
  gap: number
  thickness: number
  band: number
  longest: number
}

const ROOMY: Proportions = { margin: 14, gap: 34, thickness: 120, band: 34, longest: 400 }
/** On a phone the picture comes first: the belt only takes what stays legible. */
const COMPACT: Proportions = { margin: 10, gap: 20, thickness: 78, band: 21, longest: 280 }
const COMPACT_BELOW = 500

/** The board alone, when nothing turns around it. */
export const layOutBoard = (width: number, height: number, grid: Grid): Pick<Layout, 'window' | 'board' | 'cell'> => {
  const { margin } = Math.min(width, height) < COMPACT_BELOW ? COMPACT : ROOMY
  const cell = Math.max(1, Math.min((width - 2 * margin) / grid.width, (height - 2 * margin) / grid.height, 44))
  const size = { width: cell * grid.width, height: cell * grid.height }
  const board = { x: (width - size.width) / 2, y: (height - size.height) / 2, ...size }
  return { window: board, board, cell }
}

export const layOut = (width: number, height: number, grid: Grid): Layout => {
  const sideways = width > height * 1.3
  const { margin, gap, thickness, band, longest } = Math.min(width, height) < COMPACT_BELOW ? COMPACT : ROOMY
  const beltWidth = Math.min(longest, sideways ? width * 0.4 : width - 2 * margin)
  const room = sideways
    ? { width: width - beltWidth - 2 * margin - gap, height: height - 2 * margin }
    : { width: width - 2 * margin, height: height - thickness - 2 * margin - gap }
  const cell = Math.min(room.width / grid.width, room.height / grid.height, 44)
  const size = { width: cell * grid.width, height: cell * grid.height }

  if (sideways) {
    const left = (width - size.width - gap - beltWidth) / 2
    const board = { x: left, y: (height - size.height) / 2, ...size }
    const belt = { x: left + size.width + gap, y: (height - thickness) / 2, width: beltWidth, height: thickness }
    return { window: board, board, cell, belt, band }
  }
  const top = margin + Math.max(0, (height - 2 * margin - gap - thickness - size.height) / 2)
  const board = { x: (width - size.width) / 2, y: top, ...size }
  const belt = { x: (width - beltWidth) / 2, y: top + size.height + gap, width: beltWidth, height: thickness }
  return { window: board, board, cell, belt, band }
}
