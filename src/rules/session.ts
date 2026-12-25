import { type Belt, beltOf, type GameState, isStuck, isWon, type TouchResult, touch } from './game.ts'
import type { Level } from './level.ts'
import type { Random } from './random.ts'
import { solve } from './solver.ts'

export const EXTRA_ROOM = 12

export interface Session {
  level: Level
  capacity: number
  /** How many touches had been played when the belt was extended. */
  extendedAt: number | null
  touches: readonly number[]
  /** Every position since the start, the current one last. */
  history: readonly GameState[]
}

export const startSession = (level: Level): Session => ({
  level,
  capacity: level.capacity,
  extendedAt: null,
  touches: [],
  history: [{ gems: level.scramble, belt: [] }],
})

export const current = (session: Session) => session.history.at(-1)!
export const touchCount = (session: Session) => session.touches.length
export const won = (session: Session) => isWon(session.level, current(session))
export const stuck = (session: Session) => isStuck(session.level, current(session), session.capacity)

/** An extended belt has more room, yet a touch lifts no more than before. */
const beltIn = ({ level, capacity }: Session): Belt => ({ ...beltOf(level.capacity), capacity })

export const play = (session: Session, cell: number): { session: Session; result: TouchResult } | null => {
  const result = touch(session.level, current(session), beltIn(session), cell)
  if (!result) return null
  return { session: { ...session, touches: [...session.touches, cell], history: [...session.history, result.state] }, result }
}

export const undo = (session: Session): Session => {
  if (session.touches.length === 0) return session
  const touches = session.touches.slice(0, -1)
  const extendedAt = session.extendedAt === null ? null : Math.min(session.extendedAt, touches.length)
  return { ...session, touches, extendedAt, history: session.history.slice(0, -1) }
}

export const extendBelt = (session: Session): Session =>
  session.extendedAt === null ? { ...session, extendedAt: session.touches.length, capacity: session.capacity + EXTRA_ROOM } : session

const winFrom = (session: Session, random: Random) => {
  if (session.history.length === 1) return session.level.proof
  return solve(session.level, current(session), beltIn(session), random, 3)
}

/** The cell to touch next, or null when no win was found from here. */
export const hint = (session: Session, random: Random): number | null => winFrom(session, random)?.[0] ?? null

/** Goes back to the last position known to be winnable; the start always is. */
export const rewind = (session: Session, random: Random): Session => {
  let earlier = undo(session)
  while (earlier.history.length > 1 && !winFrom(earlier, random)) earlier = undo(earlier)
  return earlier
}
