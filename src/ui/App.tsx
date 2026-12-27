import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { addPhoto, findLevel, saveGame } from '../library/library.ts'
import { currentChoice, wayOf } from '../library/mode.ts'
import { wayFor } from '../library/progress.ts'
import { toSavedGame } from '../library/savedGame.ts'
import { currentLibrary, updateLibrary, useLibrary } from '../library/storage.ts'
import type { Level, Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { startSession } from '../rules/session.ts'
import { Home } from './Home.tsx'
import { PhotoImport } from './PhotoImport.tsx'
import { Play } from './Play.tsx'
import { PlayColouring } from './PlayColouring.tsx'
import { useGift } from './useGift.ts'
import { useScreen } from './useScreen.ts'

export const App = () => {
  const library = useLibrary()
  const { screen, open, goHome } = useScreen()
  const [notice, setNotice] = useState<string | null>(null)
  const play = (id: string) => open({ name: 'play', id, way: wayOf(currentChoice()) })
  useGift(play, () => setNotice(texts.brokenLink))

  /** The level comes with a photo made for sorting, to be played as it was announced. */
  const keepPhoto = ({ width, height, palette, backings }: Picture, wishes: Wishes, level: Level | null) => {
    const { library: added, photo } = addPhoto(currentLibrary(), 'photo', { width, height, palette, backings }, wishes)
    const written = updateLibrary(() => (level ? saveGame(added, photo.id, toSavedGame(startSession(level))) : added))
    setNotice(written ? null : texts.storageFull)
    return photo.id
  }

  const playing = screen.name === 'play' ? findLevel(library, screen.id) : undefined
  if (playing && screen.name === 'play') {
    // The history may come from a version without modes.
    const way = wayFor(playing, screen.way ?? 'sorting')
    const key = `${playing.id} ${way}`
    if (way === 'sorting') return <Play key={key} level={playing} onHome={goHome} onPlay={play} />
    return <PlayColouring key={key} level={playing} variant={way} onHome={goHome} onPlay={play} />
  }
  if (screen.name === 'import') return <PhotoImport onKeep={keepPhoto} onPlay={play} onClose={goHome} />
  return <Home notice={notice} onImport={() => open({ name: 'import' })} onPlay={play} />
}
