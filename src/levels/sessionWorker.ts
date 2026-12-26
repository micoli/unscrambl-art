import { seededRandom } from '../rules/random.ts'
import { hint, rewind, type Session } from '../rules/session.ts'

export interface Question {
  about: 'hint' | 'rewind'
  session: Session
  seed: number
}

self.onmessage = ({ data }: MessageEvent<Question>) => {
  const answer = data.about === 'hint' ? hint : rewind
  self.postMessage(answer(data.session, seededRandom(data.seed)))
}
