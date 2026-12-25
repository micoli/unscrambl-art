import { inkOn } from './colour.ts'

const SIDE = 24

/** One shape for each colour of a palette, chosen to stay distinct when tiny. */
const SHAPES = [
  'M12 4 a8 8 0 1 0 0.01 0 z',
  'M12 3 L22 20.5 H2 z',
  'M9 3 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z',
  'M12 21 L3 12 a5.2 5.2 0 0 1 9 -6 a5.2 5.2 0 0 1 9 6 z',
  'M4.5 4.5 h15 v15 h-15 z',
  'M12 2 l2.9 6.6 7.1 .7 -5.4 4.7 1.6 7 -6.2 -3.7 -6.2 3.7 1.6 -7 -5.4 -4.7 7.1 -.7 z',
  'M15.5 3 a9.3 9.3 0 1 0 5.5 13.5 a7.8 7.8 0 0 1 -5.5 -13.5 z',
  'M2 8.5 h20 v7 h-20 z',
]

const paths = new Map<number, Path2D>()

const pathOf = (colour: number) => {
  const index = colour % SHAPES.length
  if (!paths.has(index)) paths.set(index, new Path2D(SHAPES[index]!))
  return paths.get(index)!
}

/** Paints the shape of a colour, centred, in an ink that shows on it. */
export const paintSymbol = (
  context: CanvasRenderingContext2D,
  colour: number,
  palette: readonly string[],
  x: number,
  y: number,
  size: number,
) => {
  context.save()
  context.translate(x - size / 2, y - size / 2)
  context.scale(size / SIDE, size / SIDE)
  context.fillStyle = inkOn(palette[colour]!)
  context.fill(pathOf(colour))
  context.restore()
}
