import { useEffect, useRef } from 'react'
import type { Picture } from '../rules/level.ts'
import { darker, lighter } from '../view/colour.ts'

const CELL = 20

const paint = (context: CanvasRenderingContext2D, { width, height, palette, backings }: Picture) => {
  context.canvas.width = width * CELL
  context.canvas.height = height * CELL
  backings.forEach((backing, cell) => {
    const colour = palette[backing]!
    const x = (cell % width) * CELL
    const y = Math.floor(cell / width) * CELL
    context.fillStyle = darker(colour, 0.1)
    context.fillRect(x, y, CELL, CELL)
    context.fillStyle = colour
    context.fillRect(x, y, CELL - 1.5, CELL - 1.5)
    context.fillStyle = lighter(colour, 0.2)
    context.beginPath()
    context.roundRect(x + 4, y + 3, 11, 11, 5)
    context.fill()
  })
}

export const PicturePreview = ({ picture }: { picture: Picture }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => paint(canvas.current!.getContext('2d')!, picture), [picture])
  return <canvas ref={canvas} className="preview" />
}
