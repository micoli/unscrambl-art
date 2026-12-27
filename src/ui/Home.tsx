import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { updateFormat, useFormat } from '../library/format.ts'
import { type PhotoLevel, removePhoto } from '../library/library.ts'
import { updateChoice, useChoice, wayOf } from '../library/mode.ts'
import { isWonIn, starsIn } from '../library/progress.ts'
import { updateLibrary, useLibrary } from '../library/storage.ts'
import { ALBUMS, THEMES } from '../pictures/album.ts'
import { Dialog } from './Dialog.tsx'
import { FormatChoice } from './FormatChoice.tsx'
import { Hero } from './Hero.tsx'
import { InstallOffer } from './InstallOffer.tsx'
import { ModeChoice } from './ModeChoice.tsx'
import { NewVersionOffer } from './NewVersionOffer.tsx'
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
  const choice = useChoice()
  const way = wayOf(choice)
  const album = ALBUMS[format]
  const [shared, setShared] = useState<PhotoLevel | null>(null)
  const [settling, setSettling] = useState(false)
  const [doomed, setDoomed] = useState<PhotoLevel | null>(null)
  const stars = album.reduce((sum, { id }) => sum + starsIn(library, way, id), 0)
  const coloured = album.filter(({ id }) => isWonIn(library, way, id)).length

  return (
    <div className="home">
      {way === 'guided' ? (
        <Hero
          mark="♥"
          won={coloured}
          all={album.length}
          label={texts.wonCount(coloured, album.length)}
          onSettings={() => setSettling(true)}
        />
      ) : (
        <Hero
          mark="★"
          won={stars}
          all={album.length * 3}
          label={texts.albumStars(stars, album.length * 3)}
          onSettings={() => setSettling(true)}
        />
      )}
      <ModeChoice value={choice} onChange={(chosen) => updateChoice(() => chosen)} />
      <FormatChoice value={format} onChange={(chosen) => updateFormat(() => chosen)} />
      <PlayNext library={library} format={format} way={way} onPlay={onPlay} />
      <NewVersionOffer />
      <InstallOffer />
      {notice && (
        <p className="warning" role="status">
          {notice}
        </p>
      )}
      <PhotoSection library={library} way={way} onAdd={onImport} onPlay={onPlay} onShare={setShared} onRemove={setDoomed} />
      <div className="pages">
        {THEMES.map((theme) => (
          <ThemeSection key={theme} theme={theme} format={format} way={way} library={library} onPlay={onPlay} />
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
