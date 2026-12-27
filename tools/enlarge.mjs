const SAMPLES = 6

/** Doubles a picture and rounds its corners, after the Scale2x algorithm. */
const doubled = ({ width, height, backings, ...rest }) => {
  const at = (x, y) => backings[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))]
  const large = new Array(backings.length * 4)
  backings.forEach((own, cell) => {
    const x = cell % width
    const y = Math.floor(cell / width)
    const [up, right, left, down] = [at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)]
    const first = y * 2 * width * 2 + x * 2
    large[first] = left === up && left !== down && up !== right ? up : own
    large[first + 1] = up === right && up !== left && right !== down ? right : own
    large[first + width * 2] = down === left && down !== right && left !== up ? left : own
    large[first + width * 2 + 1] = right === down && right !== up && down !== left ? down : own
  })
  return { ...rest, width: width * 2, height: height * 2, backings: large }
}

/** Each cell takes the colour that covers most of it. */
const resized = ({ width, height, backings, ...rest }, side) => {
  const scale = side / Math.max(width, height)
  const [columns, rows] = [Math.round(width * scale), Math.round(height * scale)]
  const colourOf = (row, column) => {
    const counts = new Map()
    for (let v = 0.5; v < SAMPLES; v++) {
      for (let u = 0.5; u < SAMPLES; u++) {
        const y = Math.floor(((row + v / SAMPLES) * height) / rows)
        const x = Math.floor(((column + u / SAMPLES) * width) / columns)
        const colour = backings[y * width + x]
        counts.set(colour, (counts.get(colour) ?? 0) + 1)
      }
    }
    return [...counts].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0]
  }
  const cells = Array.from({ length: rows * columns }, (_, cell) => colourOf(Math.floor(cell / columns), cell % columns))
  return { ...rest, width: columns, height: rows, backings: cells }
}

/** Draws a picture again with more cells, `side` on its longest side, with smoother outlines. */
export const enlarge = (picture, side) => resized(doubled(doubled(picture)), side)
