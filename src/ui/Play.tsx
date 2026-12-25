import { useEffect, useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { makeLevelApart } from '../levels/makeLevelApart.ts'
import { type AnyLevel, nextLevel, recordWin, saveGame } from '../library/library.ts'
import { toSavedGame, toSession } from '../library/savedGame.ts'
import { starsFor } from '../library/stars.ts'
import { currentLibrary, updateLibrary, useLibrary } from '../library/storage.ts'
import { type Session, startSession, touchCount, won } from '../rules/session.ts'
import { Bunny } from './Bunny.tsx'
import { Game } from './Game.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  level: AnyLevel
  onHome: () => void
  onPlay: (id: string) => void
}

const starsOf = (session: Session) => starsFor(touchCount(session), session.level.proof.length, session.extendedAt !== null)

const resumed = ({ id, picture }: AnyLevel) => {
  const saved = currentLibrary().games[id]
  return saved ? toSession(picture, saved) : null
}

export const Play = ({ level, onHome, onPlay }: Props) => {
  const library = useLibrary()
  const [round, setRound] = useState(0)
  const [start, setStart] = useState(() => resumed(level))
  const [kept, setKept] = useState(true)

  useEffect(() => {
    if (start) return
    const stopping = new AbortController()
    makeLevelApart(level.picture, level.wishes, stopping.signal).then((made) => setStart(startSession(made)))
    return () => stopping.abort()
  }, [start, level])

  const keep = (session: Session) =>
    setKept(
      updateLibrary((now) =>
        won(session)
          ? recordWin(now, level.id, { stars: starsOf(session), touches: touchCount(session) })
          : saveGame(now, level.id, toSavedGame(session)),
      ),
    )

  if (!start) {
    return (
      <div className="waiting">
        <Bunny mood="calm" />
        <p role="status">{texts.preparing}</p>
      </div>
    )
  }

  const next = nextLevel(library, level.id)
  return (
    <Game
      key={round}
      level={level}
      title={titleOf(level)}
      start={start}
      starsOf={starsOf}
      warning={kept ? null : texts.storageFull}
      onChange={keep}
      onHome={onHome}
      onAgain={() => {
        setStart(null)
        setRound(round + 1)
      }}
      onNext={next && (() => onPlay(next.id))}
    />
  )
}
