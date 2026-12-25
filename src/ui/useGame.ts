import { type RefObject, useEffect, useRef, useState } from 'react'
import { feel } from '../feel/feel.ts'
import { texts } from '../i18n/texts.ts'
import { homeCount } from '../rules/game.ts'
import { seededRandom } from '../rules/random.ts'
import { current, extendBelt, hint, play, rewind, type Session, startSession, stuck, touchCount, undo, won } from '../rules/session.ts'
import { currentSettings } from '../settings/storage.ts'
import { type GameEvent, watchGame } from '../telemetry/watchGame.ts'
import { Stage } from '../view/Stage.ts'

const HELP_TOUCHES = 2

export const useGame = (
  canvas: RefObject<HTMLCanvasElement | null>,
  start: Session,
  onChange: (session: Session) => void,
  onEvent: (event: GameEvent) => void,
) => {
  const [session, setSession] = useState(start)
  const [watch] = useState(() => watchGame(start, onEvent))
  const [settled, setSettled] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const latest = useRef(session)
  const stage = useRef<Stage | null>(null)

  const keep = (next: Session) => {
    latest.current = next
    setSession(next)
    setNotice(null)
    onChange(next)
  }

  const jumpTo = (next: Session) => {
    keep(next)
    setSettled(true)
    stage.current?.show(current(next), next.capacity)
  }

  useEffect(() => {
    const view = new Stage(canvas.current!, latest.current.level, currentSettings().symbols)
    stage.current = view
    view.show(current(latest.current), latest.current.capacity)
    view.onLanded = feel.land
    view.onSettled = () => {
      setSettled(true)
      if (won(latest.current)) feel.win()
      else if (stuck(latest.current)) feel.stuck()
    }
    view.onTouch = (cell) => {
      const played = play(latest.current, cell)
      if (!played) return
      keep(played.session)
      watch.touched(played.session)
      setSettled(false)
      feel.lift()
      view.animate(played.result)
    }
    return () => view.dispose()
  }, [])

  const showHint = () => {
    const cell = hint(latest.current, seededRandom(Date.now()))
    const played = cell === null ? null : play(latest.current, cell)
    if (!played) return setNotice(texts.noHint)
    stage.current?.hint(played.result.lifted)
  }

  const { gems } = current(session)
  return {
    session,
    touches: touchCount(session),
    progress: homeCount(session.level, gems) / gems.length,
    extended: session.extendedAt !== null,
    won: settled && won(session),
    stuck: settled && stuck(session),
    playing: !won(session),
    notice: notice ?? (touchCount(session) < HELP_TOUCHES ? texts.help : null),
    undo: () => jumpTo(undo(latest.current)),
    restart: () => {
      watch.restarted()
      jumpTo(startSession(latest.current.level))
    },
    rewind: () => jumpTo(rewind(latest.current, seededRandom(Date.now()))),
    extend: () => jumpTo(extendBelt(latest.current)),
    hint: showHint,
  }
}
