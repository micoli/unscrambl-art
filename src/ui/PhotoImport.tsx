import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { loadPhoto } from '../photo/loadPhoto.ts'
import type { Level } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { Icon } from './Icon.tsx'
import { PhotoEditor } from './PhotoEditor.tsx'
import { PhotoSource } from './PhotoSource.tsx'

interface Props {
  onPlay: (level: Level, wishes: Wishes) => void
  onClose: () => void
}

interface Loaded {
  id: number
  photo: ImageBitmap
}

export const PhotoImport = ({ onPlay, onClose }: Props) => {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)

  const pick = async (file: File) => {
    try {
      const photo = await loadPhoto(file)
      setLoaded({ id: Date.now(), photo })
      setFailed(false)
    } catch {
      setLoaded(null)
      setFailed(true)
    }
  }

  return (
    <section className="import" role="dialog" aria-label={texts.importTitle}>
      <div className="title">
        <h2>{texts.importTitle}</h2>
        <button className="round" aria-label={texts.close} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {loaded ? (
        <PhotoEditor key={loaded.id} photo={loaded.photo} onPick={pick} onPlay={onPlay} />
      ) : (
        <PhotoSource failed={failed} onPick={pick} />
      )}
    </section>
  )
}
