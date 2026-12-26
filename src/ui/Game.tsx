import { useRef, useState } from 'react'
import { texts } from '../i18n/texts.ts'
import type { AnyLevel } from '../library/library.ts'
import type { Stars } from '../library/stars.ts'
import { EXTRA_ROOM, type Session } from '../rules/session.ts'
import { countGame } from '../telemetry/countGame.ts'
import type { Mood } from './Bunny.tsx'
import { Confetti } from './Confetti.tsx'
import { Dialog } from './Dialog.tsx'
import { Header } from './Header.tsx'
import { ShareDialog } from './ShareDialog.tsx'
import { StarRow } from './StarRow.tsx'
import { ToolButton } from './ToolButton.tsx'
import { useGame } from './useGame.ts'

const moodOf = (won: boolean, stuck: boolean): Mood => {
  if (won) return 'delighted'
  return stuck ? 'worried' : 'calm'
}

interface Props {
  level: AnyLevel
  title: string
  start: Session
  warning: string | null
  starsOf: (session: Session) => Stars
  onChange: (session: Session) => void
  onHome: () => void
  onAgain: () => void
  onNext: (() => void) | undefined
}

export const Game = ({ level, title, start, warning, starsOf, onChange, onHome, onAgain, onNext }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useGame(canvas, start, onChange, (event) => countGame(event, level))
  const [sharing, setSharing] = useState(false)
  const started = game.touches > 0

  return (
    <main>
      <Header title={title} mood={moodOf(game.won, game.stuck)} touches={game.touches} progress={game.progress} onHome={onHome} />
      <p className="notice" role="status">
        {warning ?? game.notice}
      </p>
      <canvas ref={canvas} />
      <nav>
        <ToolButton icon="undo" label={texts.undo} disabled={!started || !game.playing} onClick={game.undo} />
        <ToolButton icon="hint" label={texts.hint} disabled={game.stuck || game.thinking || !game.playing} onClick={game.hint} />
        <ToolButton
          icon="extend"
          label={texts.extend}
          badge={`+${EXTRA_ROOM}`}
          disabled={game.extended || !game.playing}
          onClick={game.extend}
        />
        <ToolButton icon="restart" label={texts.restart} disabled={!started || !game.playing} onClick={game.restart} />
      </nav>
      {game.stuck && (
        <Dialog mood="worried" title={texts.stuckTitle} text={texts.stuckText}>
          <button disabled={game.thinking} onClick={game.rewind}>
            {texts.rewind}
          </button>
          {!game.extended && (
            <button className="quiet" onClick={game.extend}>
              {texts.extendLong}
            </button>
          )}
          <button className="quiet" onClick={game.restart}>
            {texts.restart}
          </button>
        </Dialog>
      )}
      {game.won && !sharing && (
        <>
          <Confetti />
          <Dialog
            mood="delighted"
            title={texts.wonTitle}
            text={texts.wonText(game.touches)}
            extra={<StarRow stars={starsOf(game.session)} />}
          >
            {onNext && <button onClick={onNext}>{texts.next}</button>}
            <div className="pair">
              <button className={onNext && 'quiet'} onClick={onAgain}>
                {texts.again}
              </button>
              <button className="quiet" onClick={() => setSharing(true)}>
                {texts.share}
              </button>
            </div>
          </Dialog>
        </>
      )}
      {sharing && <ShareDialog level={level} onClose={() => setSharing(false)} />}
    </main>
  )
}
