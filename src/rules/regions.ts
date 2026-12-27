export interface Grid {
  width: number
  height: number
}

const AROUND = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const

/** The cells reached from a start through neighbours that all pass the test, nearest first, up to a limit. */
export const spread = (
  { width, height }: Grid,
  start: number,
  belongs: (cell: number) => boolean,
  limit = Number.POSITIVE_INFINITY,
): number[] => {
  const reached = [start]
  const seen = new Uint8Array(width * height)
  seen[start] = 1
  const visit = (cell: number) => {
    if (seen[cell] || !belongs(cell)) return
    seen[cell] = 1
    reached.push(cell)
  }
  for (let index = 0; index < reached.length && reached.length < limit; index++) {
    const cell = reached[index]!
    const column = cell % width
    const row = Math.floor(cell / width)
    for (const [x, y] of AROUND) {
      if (column + x >= 0 && column + x < width && row + y >= 0 && row + y < height) visit(cell + y * width + x)
    }
  }
  return reached.length > limit ? reached.slice(0, limit) : reached
}

/** Splits the cells of a grid into connected regions of one colour, leaving out negative colours. */
export const regions = (grid: Grid, colours: readonly number[]): number[][] => {
  const seen = new Uint8Array(colours.length)
  const found: number[][] = []
  colours.forEach((colour, start) => {
    if (colour < 0 || seen[start]) return
    const region = spread(grid, start, (cell) => colours[cell] === colour)
    for (const cell of region) seen[cell] = 1
    found.push(region)
  })
  return found
}
