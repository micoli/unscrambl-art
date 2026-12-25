import { clamp } from '../view/geometry.ts'

export interface Size {
  width: number
  height: number
}

/** The square of the photo that becomes the picture, in photo pixels. */
export interface Crop {
  x: number
  y: number
  side: number
}

const CLOSEST = 8

const inside = ({ width, height }: Size, { x, y, side }: Crop): Crop => ({
  x: clamp(x, 0, width - side),
  y: clamp(y, 0, height - side),
  side,
})

export const centredCrop = ({ width, height }: Size): Crop => {
  const side = Math.min(width, height)
  return { x: (width - side) / 2, y: (height - side) / 2, side }
}

/** Moves the photo under the frame. Distances are shares of the frame. */
export const panCrop = (photo: Size, crop: Crop, x: number, y: number) =>
  inside(photo, { ...crop, x: crop.x - x * crop.side, y: crop.y - y * crop.side })

/** Zooms while keeping the given point of the frame still. */
export const zoomCrop = (photo: Size, crop: Crop, factor: number, x: number, y: number) => {
  const widest = Math.min(photo.width, photo.height)
  const side = clamp(crop.side / factor, widest / CLOSEST, widest)
  return inside(photo, { x: crop.x + x * (crop.side - side), y: crop.y + y * (crop.side - side), side })
}
