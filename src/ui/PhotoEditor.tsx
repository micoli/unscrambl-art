import { useDeferredValue, useMemo, useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { centredCrop } from '../photo/crop.ts'
import { type Difficulty, WISHES } from '../photo/difficulty.ts'
import { readPixels } from '../photo/readPixels.ts'
import { toPicture } from '../photo/toPicture.ts'
import type { Level } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { CropFrame } from './CropFrame.tsx'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { PhotoButton } from './PhotoButton.tsx'
import { PhotoThumb } from './PhotoThumb.tsx'
import { PicturePreview } from './PicturePreview.tsx'
import { Slider } from './Slider.tsx'
import { usePhotoLevel } from './usePhotoLevel.ts'

interface Props {
  photo: ImageBitmap
  onPick: (file: File) => void
  onPlay: (level: Level, wishes: Wishes) => void
}

export const PhotoEditor = ({ photo, onPick, onPlay }: Props) => {
  const [crop, setCrop] = useState(() => centredCrop(photo))
  const [size, setSize] = useState(22)
  const [colours, setColours] = useState(6)
  const [difficulty, setDifficulty] = useState<Difficulty>('gentle')
  const wishes = WISHES[difficulty]

  const settledCrop = useDeferredValue(crop)
  const settledSize = useDeferredValue(size)
  const picture = useMemo(() => toPicture(readPixels(photo, settledCrop, settledSize), colours), [photo, settledCrop, settledSize, colours])
  const level = usePhotoLevel(picture, wishes)

  const forecast = () => {
    if (!picture) return texts.photoPlain
    return level ? texts.forecast(level.proof.length, level.capacity) : texts.preparing
  }

  return (
    <div className="editor">
      <CropFrame photo={photo} onCrop={setCrop}>
        {picture ? <PicturePreview picture={picture} /> : <PhotoThumb photo={photo} crop={crop} />}
      </CropFrame>
      <div className="settings">
        <p className="tip">{texts.cropTip}</p>
        <div className="tuning">
          <PhotoThumb photo={photo} crop={crop} />
          <div>
            <Slider label={texts.size} value={size} shown={`${size} × ${size}`} least={12} most={28} step={2} onChange={setSize} />
            <Slider label={texts.colours} value={colours} shown={`${colours}`} least={3} most={8} step={1} onChange={setColours} />
          </div>
        </div>
        <DifficultyChoice value={difficulty} onChange={setDifficulty} />
        <p className="forecast" role="status">
          {forecast()}
        </p>
        <div className="choices">
          <button disabled={!level} onClick={() => level && onPlay(level, wishes)}>
            {texts.play}
          </button>
          <PhotoButton label={texts.otherPhoto} quiet onPick={onPick} />
        </div>
      </div>
    </div>
  )
}
