import { useRef, useState } from 'react'
import { texts } from '../i18n/texts.ts'
import type { AnyLevel } from '../library/library.ts'
import { starsForMystery } from '../library/stars.ts'
import type { Colouring } from '../rules/colouring.ts'
import { useSettings } from '../settings/storage.ts'
import { countGame } from '../telemetry/countGame.ts'
import { Header } from './Header.tsx'
import { Palette } from './Palette.tsx'
import { ShareDialog } from './ShareDialog.tsx'
import { StarRow } from './StarRow.tsx'
import { ToolButton } from './ToolButton.tsx'
import { useColouring } from './useColouring.ts'
import { WonDialog } from './WonDialog.tsx'

interface Props {
  level: AnyLevel
  title: string
  start: Colouring
  warning: string | null
  onChange: (colouring: Colouring) => void
  onHome: () => void
  onAgain: () => void
  onNext: (() => void) | undefined
}

export const ColouringGame = ({ level, title, start, warning, onChange, onHome, onAgain, onNext }: Props) => {
  const { variant, picture } = start
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useColouring(canvas, start, onChange, (event) => countGame(event, level, variant))
  const { symbols } = useSettings()
  const [sharing, setSharing] = useState(false)
  const isMystery = variant === 'mystery'
  const stars = <StarRow stars={starsForMystery(game.slips)} />

  return (
    <main className="colouring">
      <Header
        title={title}
        mood={game.won ? 'delighted' : 'calm'}
        detail={isMystery ? stars : texts.zones(game.colouredZones, game.allZones)}
        progress={game.progress}
        onHome={onHome}
      />
      <p className="notice" role="status">
        {warning ?? game.notice}
      </p>
      <canvas ref={canvas} />
      <Palette variant={variant} palette={picture.palette} pots={game.pots} chosen={game.chosen} symbols={symbols} onChoose={game.choose} />
      <nav>
        <ToolButton icon="hint" label={texts.hint} disabled={!game.playing} onClick={game.hint} />
        <ToolButton icon="restart" label={texts.restart} disabled={!game.begun || !game.playing} onClick={game.restart} />
      </nav>
      {game.won && !sharing && (
        <WonDialog
          text={isMystery ? texts.mysteryWonText(game.slips) : texts.guidedWonText}
          extra={isMystery ? stars : undefined}
          onNext={onNext}
          onAgain={onAgain}
          onShare={() => setSharing(true)}
        />
      )}
      {sharing && <ShareDialog level={level} onClose={() => setSharing(false)} />}
    </main>
  )
}
