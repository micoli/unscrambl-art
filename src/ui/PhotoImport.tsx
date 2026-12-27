import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { loadPhoto } from '../photo/loadPhoto.ts'
import type { Level, Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { Icon } from './Icon.tsx'
import { PhotoEditor } from './PhotoEditor.tsx'
import { PhotoSource } from './PhotoSource.tsx'

interface Props {
  /** Adds the level to the photos of the player and returns its id. */
  onKeep: (picture: Picture, wishes: Wishes, level: Level | null) => string
  onPlay: (id: string) => void
  onClose: () => void
}

interface Batch {
  id: number
  photos: readonly ImageBitmap[]
  at: number
}

const readable = async (files: readonly File[]) => {
  const loaded = await Promise.allSettled(files.map(loadPhoto))
  return loaded.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
}

export const PhotoImport = ({ onKeep, onPlay, onClose }: Props) => {
  const [batch, setBatch] = useState<Batch | null>(null)
  const [failed, setFailed] = useState(false)

  const pick = async (files: readonly File[]) => {
    const photos = await readable(files)
    setBatch(photos.length > 0 ? { id: Date.now(), photos, at: 0 } : null)
    setFailed(photos.length === 0)
  }

  const keep = (picture: Picture, wishes: Wishes, level: Level | null) => {
    const id = onKeep(picture, wishes, level)
    if (!batch || batch.photos.length === 1) return onPlay(id)
    if (batch.at === batch.photos.length - 1) return onClose()
    setBatch({ ...batch, at: batch.at + 1 })
  }

  const several = batch && batch.photos.length > 1
  return (
    <section className="import">
      <div className="title">
        <h2>{several ? texts.photoOf(batch.at + 1, batch.photos.length) : texts.importTitle}</h2>
        <button className="round" aria-label={texts.close} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {batch ? (
        <PhotoEditor
          key={`${batch.id}-${batch.at}`}
          photo={batch.photos[batch.at]!}
          action={several ? texts.addToMine : texts.play}
          onPick={pick}
          onKeep={keep}
        />
      ) : (
        <PhotoSource failed={failed} onPick={pick} />
      )}
    </section>
  )
}
