import { useState } from 'react'
import { texts } from '../i18n/texts.ts'
import { makeLevelApart } from '../levels/makeLevelApart.ts'
import type { Round } from '../levels/round.ts'
import { kitten } from '../pictures/kitten.ts'
import { makeLevel, type Wishes } from '../rules/makeLevel.ts'
import { seededRandom } from '../rules/random.ts'
import { Game } from './Game.tsx'
import { PhotoImport } from './PhotoImport.tsx'

const GENTLE: Wishes = { capacity: 60, forgiving: true }

const firstRound = (): Round => ({
  id: 0,
  title: texts.kitten,
  level: makeLevel(kitten, GENTLE, seededRandom(Date.now())),
  wishes: GENTLE,
})

export const App = () => {
  const [round, setRound] = useState(firstRound)
  const [importing, setImporting] = useState(false)

  const renew = async () => {
    const level = await makeLevelApart(round.level, round.wishes)
    setRound({ ...round, id: round.id + 1, level })
  }

  return (
    <>
      <Game key={round.id} round={round} onRenew={renew} onPhoto={() => setImporting(true)} />
      {importing && (
        <PhotoImport
          onClose={() => setImporting(false)}
          onPlay={(level, wishes) => {
            setRound({ id: round.id + 1, title: texts.myPhoto, level, wishes })
            setImporting(false)
          }}
        />
      )}
    </>
  )
}
