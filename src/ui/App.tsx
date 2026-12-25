import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { addPhoto, findLevel, saveGame } from '../library/library.ts'
import { toSavedGame } from '../library/savedGame.ts'
import { currentLibrary, updateLibrary, useLibrary } from '../library/storage.ts'
import type { Level } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { startSession } from '../rules/session.ts'
import { Home } from './Home.tsx'
import { PhotoImport } from './PhotoImport.tsx'
import { Play } from './Play.tsx'
import { useGift } from './useGift.ts'
import { useScreen } from './useScreen.ts'

export const App = () => {
  const library = useLibrary()
  const { screen, open, goHome } = useScreen()
  const [notice, setNotice] = useState<string | null>(null)
  const play = (id: string) => open({ name: 'play', id })
  useGift(play, () => setNotice(texts.brokenLink))

  const keepPhoto = (level: Level, wishes: Wishes) => {
    const { width, height, palette, backings } = level
    const { library: added, photo } = addPhoto(currentLibrary(), 'photo', { width, height, palette, backings }, wishes)
    const written = updateLibrary(() => saveGame(added, photo.id, toSavedGame(startSession(level))))
    setNotice(written ? null : texts.storageFull)
    return photo.id
  }

  const playing = screen.name === 'play' ? findLevel(library, screen.id) : undefined
  if (playing) return <Play key={playing.id} level={playing} onHome={goHome} onPlay={play} />
  if (screen.name === 'import') return <PhotoImport onKeep={keepPhoto} onPlay={play} onClose={goHome} />
  return <Home notice={notice} onImport={() => open({ name: 'import' })} onPlay={play} />
}
