import type { Session } from '../rules/session.ts'
import type { Question } from './sessionWorker.ts'
import { workApart } from './workApart.ts'

const ask = <Answer>(about: Question['about'], session: Session, signal: AbortSignal) => {
  const worker = new Worker(new URL('./sessionWorker.ts', import.meta.url), { type: 'module' })
  return workApart<Answer>(worker, { about, session, seed: Date.now() } satisfies Question, signal)
}

// A hint only looks at the current position and whether it is the first: the rest would be copied for nothing.
export const hintApart = (session: Session, signal: AbortSignal) =>
  ask<number | null>('hint', { ...session, history: session.history.slice(-2) }, signal)

export const rewindApart = (session: Session, signal: AbortSignal) => ask<Session>('rewind', session, signal)
