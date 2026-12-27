import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import type { Library, PhotoLevel } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import { Icon } from './Icon.tsx'
import { LevelCard } from './LevelCard.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  library: Library
  way: Way
  onAdd: () => void
  onPlay: (id: string) => void
  onShare: (photo: PhotoLevel) => void
  onRemove: (photo: PhotoLevel) => void
}

export const PhotoSection = ({ library, way, onAdd, onPlay, onShare, onRemove }: Props) => {
  const [sorting, setSorting] = useState(false)
  const { photos } = library

  return (
    <section className="page photos">
      <div className="heading">
        <h2>{texts.myPhotos}</h2>
        {photos.length > 0 && (
          <button aria-pressed={sorting} onClick={() => setSorting(!sorting)}>
            {sorting ? texts.done : texts.sort}
          </button>
        )}
      </div>
      <div className="cards">
        <button className="card add" onClick={onAdd}>
          <span className="sticker">
            <Icon name="photo" />
          </span>
          <span className="name">{texts.addPhoto}</span>
        </button>
        {photos.map((photo) => (
          <div key={photo.id} className="slot">
            <LevelCard level={photo} library={library} way={way} open onPlay={() => onPlay(photo.id)} />
            {sorting && (
              <div className="sorting">
                <button className="round share" aria-label={`${texts.share} ${titleOf(photo)}`} onClick={() => onShare(photo)}>
                  <Icon name="share" />
                </button>
                <button className="round remove" aria-label={`${texts.remove} ${titleOf(photo)}`} onClick={() => onRemove(photo)}>
                  <Icon name="remove" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
