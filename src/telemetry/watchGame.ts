import { type Session, stuck, touchCount, won } from '../rules/session.ts'

export type GameEvent = 'started' | 'failed' | 'won'

/** Reports each event once per game, however often the player undoes; a resumed game does not start again. */
export const watchGame = (start: Session, report: (event: GameEvent) => void) => {
  const reported = new Set<GameEvent>()
  if (touchCount(start) > 0) reported.add('started')
  if (stuck(start)) reported.add('failed')

  const once = (event: GameEvent) => {
    if (reported.has(event)) return
    reported.add(event)
    report(event)
  }

  return {
    touched: (session: Session) => {
      once('started')
      if (won(session)) once('won')
      else if (stuck(session)) once('failed')
    },
    restarted: () => reported.clear(),
  }
}
