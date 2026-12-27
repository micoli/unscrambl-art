import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { updateFormat, useFormat } from '../library/format.ts'
import { type PhotoLevel, removePhoto } from '../library/library.ts'
import { updateLibrary, useLibrary } from '../library/storage.ts'
import { ALBUMS, THEMES } from '../pictures/album.ts'
import { Dialog } from './Dialog.tsx'
import { FormatChoice } from './FormatChoice.tsx'
import { Hero } from './Hero.tsx'
import { InstallOffer } from './InstallOffer.tsx'
import { PhotoSection } from './PhotoSection.tsx'
import { PlayNext } from './PlayNext.tsx'
import { SettingsDialog } from './SettingsDialog.tsx'
import { ShareDialog } from './ShareDialog.tsx'
import { ThemeSection } from './ThemeSection.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  notice: string | null
  onImport: () => void
  onPlay: (id: string) => void
}

export const Home = ({ notice, onImport, onPlay }: Props) => {
  const library = useLibrary()
  const format = useFormat()
  const album = ALBUMS[format]
  const [shared, setShared] = useState<PhotoLevel | null>(null)
  const [settling, setSettling] = useState(false)
  const [doomed, setDoomed] = useState<PhotoLevel | null>(null)
  const stars = album.reduce((sum, { id }) => sum + (library.results[id]?.stars ?? 0), 0)

  return (
    <div className="home">
      <Hero stars={stars} all={album.length * 3} onSettings={() => setSettling(true)} />
      <PlayNext library={library} format={format} onPlay={onPlay} />
      <InstallOffer />
      {notice && (
        <p className="warning" role="status">
          {notice}
        </p>
      )}
      <PhotoSection library={library} onAdd={onImport} onPlay={onPlay} onShare={setShared} onRemove={setDoomed} />
      <FormatChoice value={format} onChange={(chosen) => updateFormat(() => chosen)} />
      <div className="pages">
        {THEMES.map((theme) => (
          <ThemeSection key={theme} theme={theme} format={format} library={library} onPlay={onPlay} />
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
