import { useRef } from 'react'
import { texts } from '../i18n/texts.ts'
import type { Round } from '../levels/round.ts'
import { EXTRA_ROOM } from '../rules/session.ts'
import type { Mood } from './Bunny.tsx'
import { Confetti } from './Confetti.tsx'
import { Dialog } from './Dialog.tsx'
import { Header } from './Header.tsx'
import { ToolButton } from './ToolButton.tsx'
import { useGame } from './useGame.ts'

const moodOf = (won: boolean, stuck: boolean): Mood => {
  if (won) return 'delighted'
  return stuck ? 'worried' : 'calm'
}

interface Props {
  round: Round
  onRenew: () => void
  onPhoto: () => void
}

export const Game = ({ round, onRenew, onPhoto }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useGame(canvas, round.level)
  const started = game.touches > 0

  return (
    <main>
      <Header title={round.title} mood={moodOf(game.won, game.stuck)} touches={game.touches} progress={game.progress} onPhoto={onPhoto} />
      <p className="notice" role="status">
        {game.notice}
      </p>
      <canvas ref={canvas} />
      <nav>
        <ToolButton icon="undo" label={texts.undo} disabled={!started || !game.playing} onClick={game.undo} />
        <ToolButton icon="hint" label={texts.hint} disabled={game.stuck || !game.playing} onClick={game.hint} />
        <ToolButton
          icon="extend"
          label={texts.extend}
          badge={`+${EXTRA_ROOM}`}
          disabled={game.extended || !game.playing}
          onClick={game.extend}
        />
        <ToolButton icon="restart" label={texts.restart} disabled={!started} onClick={game.restart} />
      </nav>
      {game.stuck && (
        <Dialog mood="worried" title={texts.stuckTitle} text={texts.stuckText}>
          <button onClick={game.rewind}>{texts.rewind}</button>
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
      {game.won && (
        <>
          <Confetti />
          <Dialog mood="delighted" title={texts.wonTitle} text={texts.wonText(game.touches)}>
            <button onClick={onRenew}>{texts.again}</button>
          </Dialog>
        </>
      )}
    </main>
  )
}
