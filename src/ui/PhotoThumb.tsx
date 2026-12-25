import { useEffect, useRef } from 'react'
import type { Crop } from '../photo/crop.ts'

const SIDE = 240

export const PhotoThumb = ({ photo, crop }: { photo: ImageBitmap; crop: Crop }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current!.getContext('2d')!
    context.clearRect(0, 0, SIDE, SIDE)
    context.drawImage(photo, crop.x, crop.y, crop.side, crop.side, 0, 0, SIDE, SIDE)
  }, [photo, crop])
  return <canvas ref={canvas} className="thumb" width={SIDE} height={SIDE} />
}
