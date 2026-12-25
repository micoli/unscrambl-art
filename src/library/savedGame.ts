import type { Level, Picture } from '../rules/level.ts'
import { extendBelt, play, type Session, startSession } from '../rules/session.ts'
import { RULES, type SavedGame } from './library.ts'

export const toSavedGame = ({ level, touches, extendedAt }: Session): SavedGame => ({
  rules: RULES,
  scramble: level.scramble,
  capacity: level.capacity,
  proof: level.proof,
  touches,
  extendedAt,
})

/** Null when the saved game does not fit the picture, for instance after the album changed. */
export const toSession = (picture: Picture, saved: SavedGame): Session | null => {
  if (saved.scramble.length !== picture.backings.length) return null
  const level: Level = { ...picture, scramble: saved.scramble, capacity: saved.capacity, proof: saved.proof }
  let session = startSession(level)
  for (const [index, cell] of saved.touches.entries()) {
    if (index === saved.extendedAt) session = extendBelt(session)
    const played = play(session, cell)
    if (!played) return null
    session = played.session
  }
  return saved.extendedAt === null ? session : extendBelt(session)
}
