import { useEffect, useRef } from 'react'
import { paintSymbol } from '../view/symbols.ts'

const SIDE = 72

export const SwatchSymbol = ({ colour, palette }: { colour: number; palette: readonly string[] }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current!.getContext('2d')!
    context.clearRect(0, 0, SIDE, SIDE)
    paintSymbol(context, colour, palette, SIDE / 2, SIDE / 2, SIDE)
  }, [colour, palette])
  return <canvas ref={canvas} width={SIDE} height={SIDE} />
}
