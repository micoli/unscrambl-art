import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { type AnyLevel, nextLevel, recordColouring, saveColouring } from '../library/library.ts'
import { toColouring, toSavedColouring } from '../library/savedColouring.ts'
import { starsForMystery } from '../library/stars.ts'
import { currentLibrary, updateLibrary, useLibrary } from '../library/storage.ts'
import { type Colouring, isFinished, slipCount, startColouring, type Variant } from '../rules/colouring.ts'
import { makeClues } from '../rules/makeClues.ts'
import { ColouringGame } from './ColouringGame.tsx'
import { titleOf } from './titleOf.ts'

interface Props {
  level: AnyLevel
  variant: Variant
  onHome: () => void
  onPlay: (id: string) => void
}

const fresh = ({ picture }: AnyLevel, variant: Variant) =>
  startColouring(variant, picture, variant === 'mystery' ? makeClues(picture, Math.random) : [])

const resumed = ({ id, picture }: AnyLevel, variant: Variant) => {
  const saved = currentLibrary().colourings[variant].games[id]
  return saved ? toColouring(variant, picture, saved) : null
}

export const PlayColouring = ({ level, variant, onHome, onPlay }: Props) => {
  const library = useLibrary()
  const [{ round, start }, setGame] = useState(() => ({ round: 0, start: resumed(level, variant) ?? fresh(level, variant) }))
  const [kept, setKept] = useState(true)

  const keep = (colouring: Colouring) => {
    const stars = variant === 'mystery' ? starsForMystery(slipCount(colouring)) : null
    setKept(
      updateLibrary((now) =>
        isFinished(colouring)
          ? recordColouring(now, variant, level.id, stars)
          : saveColouring(now, variant, level.id, toSavedColouring(colouring)),
      ),
    )
  }

  const next = nextLevel(library, level.id, variant)
  return (
    <ColouringGame
      key={round}
      level={level}
      title={titleOf(level)}
      start={start}
      warning={kept ? null : texts.storageFull}
      onChange={keep}
      onHome={onHome}
      onAgain={() => setGame({ round: round + 1, start: fresh(level, variant) })}
      onNext={next && (() => onPlay(next.id))}
    />
  )
}
