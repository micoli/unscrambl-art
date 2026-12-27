import { type Colouring, isBegun, isFinished } from '../rules/colouring.ts'
import { type Session, stuck, touchCount, won } from '../rules/session.ts'

export type GameEvent = 'started' | 'failed' | 'won'

const reportOnce = (before: readonly GameEvent[], report: (event: GameEvent) => void) => {
  const reported = new Set(before)
  return {
    once: (event: GameEvent) => {
      if (reported.has(event)) return
      reported.add(event)
      report(event)
    },
    restarted: () => reported.clear(),
  }
}

/** Reports each event once per game, however often the player undoes; a resumed game does not start again. */
export const watchGame = (start: Session, report: (event: GameEvent) => void) => {
  const before: GameEvent[] = []
  if (touchCount(start) > 0) before.push('started')
  if (stuck(start)) before.push('failed')
  const { once, restarted } = reportOnce(before, report)

  return {
    touched: (session: Session) => {
      once('started')
      if (won(session)) once('won')
      else if (stuck(session)) once('failed')
    },
    restarted,
  }
}

/** A colouring cannot fail. */
export const watchColouring = (start: Colouring, report: (event: GameEvent) => void) => {
  const { once, restarted } = reportOnce(isBegun(start) ? ['started'] : [], report)
  return {
    changed: (colouring: Colouring) => {
      once('started')
      if (isFinished(colouring)) once('won')
    },
    restarted,
  }
}
