export interface Picture {
  width: number
  height: number
  palette: readonly string[]
  /** Colour index of every cell, row by row. */
  backings: readonly number[]
}

export interface Level extends Picture {
  scramble: readonly number[]
  capacity: number
  /** The cells to touch, in order, to win without any aid. */
  proof: readonly number[]
}
