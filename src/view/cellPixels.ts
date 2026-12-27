import type { Camera } from './camera.ts'
import type { Box, Point } from './geometry.ts'

const ORIGIN: Point = { x: 0, y: 0 }

/** Edges fall on whole pixels, so that a cell can be painted again without a trace on its neighbours. */
export const cellPixels = (camera: Camera, cell: number, columns: number, size: number, density: number): Box => {
  const column = cell % columns
  const row = Math.floor(cell / columns)
  const from = camera.toScreen({ x: column * size, y: row * size }, ORIGIN)
  const to = camera.toScreen({ x: (column + 1) * size, y: (row + 1) * size }, ORIGIN)
  const x = Math.round(from.x * density)
  const y = Math.round(from.y * density)
  return { x, y, width: Math.round(to.x * density) - x, height: Math.round(to.y * density) - y }
}
