import { darker, lighter } from './colour.ts'
import { paintSymbol } from './symbols.ts'

const ART_SIZE = 96

const canvasFor = (paint: (context: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas')
  canvas.width = ART_SIZE
  canvas.height = ART_SIZE
  paint(canvas.getContext('2d')!)
  return canvas
}

const facet = (context: CanvasRenderingContext2D, colour: string, points: readonly [number, number][]) => {
  context.fillStyle = colour
  context.beginPath()
  for (const [x, y] of points) context.lineTo(x * ART_SIZE, y * ART_SIZE)
  context.fill()
}

const looseGem = (colour: string) =>
  canvasFor((context) => {
    context.fillStyle = darker(colour, 0.38)
    context.beginPath()
    context.roundRect(4, 6, 88, 88, 26)
    context.fill()
    context.beginPath()
    context.roundRect(6, 4, 84, 82, 24)
    context.save()
    context.clip()
    facet(context, lighter(colour, 0.5), [
      [0, 0],
      [1, 0],
      [0.5, 0.47],
    ])
    facet(context, lighter(colour, 0.22), [
      [0, 0],
      [0, 1],
      [0.5, 0.47],
    ])
    facet(context, colour, [
      [1, 0],
      [1, 1],
      [0.5, 0.47],
    ])
    facet(context, darker(colour, 0.14), [
      [0, 1],
      [1, 1],
      [0.5, 0.47],
    ])
    context.restore()
    context.fillStyle = 'rgba(255, 255, 255, 0.75)'
    context.beginPath()
    context.ellipse(30, 21, 12, 6, -0.4, 0, Math.PI * 2)
    context.fill()
  })

const homeGem = (colour: string) =>
  canvasFor((context) => {
    context.fillStyle = colour
    context.fillRect(0, 0, ART_SIZE, ART_SIZE)
    context.fillStyle = darker(colour, 0.1)
    context.fillRect(0, ART_SIZE - 7, ART_SIZE, 7)
    context.fillRect(ART_SIZE - 7, 0, 7, ART_SIZE)
    context.fillStyle = lighter(colour, 0.28)
    context.beginPath()
    context.roundRect(16, 14, 58, 58, 24)
    context.fill()
    context.fillStyle = lighter(colour, 0.12)
    context.beginPath()
    context.roundRect(20, 20, 54, 54, 22)
    context.fill()
  })

export interface GemArt {
  loose: HTMLCanvasElement
  home: HTMLCanvasElement
}

export const gemArt = (palette: readonly string[], symbols: boolean): GemArt[] =>
  palette.map((colour, index) => {
    const art = { loose: looseGem(colour), home: homeGem(colour) }
    if (symbols) paintSymbol(art.loose.getContext('2d')!, index, palette, ART_SIZE / 2, ART_SIZE * 0.47, ART_SIZE * 0.56)
    return art
  })
