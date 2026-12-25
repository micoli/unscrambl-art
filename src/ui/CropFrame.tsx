import { type Dispatch, type ReactNode, type SetStateAction, useEffect, useRef } from 'react'
import { type Crop, panCrop, zoomCrop } from '../photo/crop.ts'
import { listenToGestures } from '../view/gestures.ts'

interface Props {
  photo: ImageBitmap
  onCrop: Dispatch<SetStateAction<Crop>>
  children: ReactNode
}

/** Turns drags and pinches on the preview into moves of the photo beneath it. */
export const CropFrame = ({ photo, onCrop, children }: Props) => {
  const frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = frame.current!
    return listenToGestures(element, {
      tap: () => {},
      pan: (x, y) => onCrop((crop) => panCrop(photo, crop, x / element.clientWidth, y / element.clientHeight)),
      zoom: (factor, around) =>
        onCrop((crop) => zoomCrop(photo, crop, factor, around.x / element.clientWidth, around.y / element.clientHeight)),
    })
  }, [photo, onCrop])

  return (
    <div ref={frame} className="crop">
      {children}
    </div>
  )
}
