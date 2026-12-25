import type { Crop } from './crop.ts'
import { type Pixels, SAMPLES } from './toPicture.ts'

let shared: CanvasRenderingContext2D | null = null

export const readPixels = (photo: ImageBitmap, crop: Crop, cells: number): Pixels => {
  shared ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const side = cells * SAMPLES
  shared.canvas.width = side
  shared.canvas.height = side
  // Transparent areas become white instead of black.
  shared.fillStyle = '#ffffff'
  shared.fillRect(0, 0, side, side)
  shared.imageSmoothingQuality = 'high'
  shared.drawImage(photo, crop.x, crop.y, crop.side, crop.side, 0, 0, side, side)
  return { data: shared.getImageData(0, 0, side, side).data, side }
}
