export interface Grid {
  width: number
  height: number
}

/** The cells reached from a start through neighbours that all pass the test, nearest first. */
export const spread = ({ width, height }: Grid, start: number, belongs: (cell: number) => boolean): number[] => {
  const reached = [start]
  const seen = new Uint8Array(width * height)
  seen[start] = 1
  const visit = (cell: number) => {
    if (seen[cell] || !belongs(cell)) return
    seen[cell] = 1
    reached.push(cell)
  }
  for (let index = 0; index < reached.length; index++) {
    const cell = reached[index]!
    const column = cell % width
    if (column > 0) visit(cell - 1)
    if (column < width - 1) visit(cell + 1)
    if (cell >= width) visit(cell - width)
    if (cell < width * (height - 1)) visit(cell + width)
  }
  return reached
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
