import { useEffect, useRef } from 'react'
import type { Picture } from '../rules/level.ts'
import { darker, lighter } from '../view/colour.ts'

const paint = (context: CanvasRenderingContext2D, { width, height, palette, backings }: Picture, side: number) => {
  context.canvas.width = width * side
  context.canvas.height = height * side
  backings.forEach((backing, cell) => {
    const colour = palette[backing]!
    const x = (cell % width) * side
    const y = Math.floor(cell / width) * side
    context.fillStyle = darker(colour, 0.1)
    context.fillRect(x, y, side, side)
    context.fillStyle = colour
    context.fillRect(x, y, side * 0.925, side * 0.925)
    context.fillStyle = lighter(colour, 0.2)
    context.beginPath()
    context.roundRect(x + side * 0.2, y + side * 0.15, side * 0.55, side * 0.55, side * 0.25)
    context.fill()
  })
}

export const PicturePreview = ({ picture, cell }: { picture: Picture; cell: number }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => paint(canvas.current!.getContext('2d')!, picture, cell), [picture, cell])
  return <canvas ref={canvas} className="preview" />
}
