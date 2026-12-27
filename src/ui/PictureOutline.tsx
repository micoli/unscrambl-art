import { useEffect, useRef } from 'react'
import type { Picture } from '../rules/level.ts'

const PAPER = '#e9deef'
const LINE = '#a68ab5'

const paint = (context: CanvasRenderingContext2D, { width, height, backings }: Picture, side: number) => {
  context.canvas.width = width * side
  context.canvas.height = height * side
  context.fillStyle = PAPER
  context.fillRect(0, 0, width * side, height * side)
  context.fillStyle = LINE
  const line = side * 0.3
  backings.forEach((backing, cell) => {
    const column = cell % width
    const row = Math.floor(cell / width)
    if (column < width - 1 && backings[cell + 1] !== backing) context.fillRect((column + 1) * side - line / 2, row * side, line, side)
    if (row < height - 1 && backings[cell + width] !== backing) context.fillRect(column * side, (row + 1) * side - line / 2, side, line)
  })
}

/** A picture whose colours are still to be deduced. */
export const PictureOutline = ({ picture, cell }: { picture: Picture; cell: number }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => paint(canvas.current!.getContext('2d')!, picture, cell), [picture, cell])
  return <canvas ref={canvas} className="preview" />
}
