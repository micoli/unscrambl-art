import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { isOpen, type PhotoLevel, removePhoto } from '../library/library.ts'
import { updateLibrary, useLibrary } from '../library/storage.ts'
import { ALBUM, pageOf, THEMES } from '../pictures/album.ts'
import { Bunny } from './Bunny.tsx'
import { Dialog } from './Dialog.tsx'
import { Icon } from './Icon.tsx'
import { LevelCard } from './LevelCard.tsx'
import { PhotoSection } from './PhotoSection.tsx'
import { SettingsDialog } from './SettingsDialog.tsx'
import { ShareDialog } from './ShareDialog.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  notice: string | null
  onImport: () => void
  onPlay: (id: string) => void
}

export const Home = ({ notice, onImport, onPlay }: Props) => {
  const library = useLibrary()
  const [shared, setShared] = useState<PhotoLevel | null>(null)
  const [settling, setSettling] = useState(false)
  const [doomed, setDoomed] = useState<PhotoLevel | null>(null)
  const stars = ALBUM.reduce((sum, { id }) => sum + (library.results[id]?.stars ?? 0), 0)

  return (
    <div className="home">
      <div className="banner">
        <Bunny mood="calm" />
        <div>
          <h1>Unscrambl’Art</h1>
          <p>{texts.albumStars(stars, ALBUM.length * 3)}</p>
        </div>
        <button className="round" aria-label={texts.settings} onClick={() => setSettling(true)}>
          <Icon name="settings" />
        </button>
      </div>
      {notice && (
        <p className="warning" role="status">
          {notice}
        </p>
      )}
      <PhotoSection library={library} onAdd={onImport} onPlay={onPlay} onShare={setShared} onRemove={setDoomed} />
      <div className="pages">
        {THEMES.map((theme) => (
          <section key={theme} className="page">
            <div className="heading">
              <h2>{texts.themes[theme]}</h2>
            </div>
            <div className="cards">
              {pageOf(theme).map((level) => (
                <LevelCard key={level.id} level={level} library={library} open={isOpen(library, level)} onPlay={() => onPlay(level.id)} />
              ))}
            </div>
          </section>
        ))}
      </div>
      {settling && <SettingsDialog onClose={() => setSettling(false)} />}
      {shared && <ShareDialog level={shared} onClose={() => setShared(null)} />}
      {doomed && (
        <Dialog mood="worried" title={texts.removeTitle(titleOf(doomed))} text={texts.removeText}>
          <button
            onClick={() => {
              updateLibrary((now) => removePhoto(now, doomed.id))
              setDoomed(null)
            }}
          >
            {texts.remove}
          </button>
          <button className="quiet" onClick={() => setDoomed(null)}>
            {texts.keep}
          </button>
        </Dialog>
      )}
    </div>
  )
}
