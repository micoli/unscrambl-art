import { metrics } from '@sentry/react'
import type { AnyLevel } from '../library/library.ts'
import { describeLevel } from './describeLevel.ts'
import type { GameEvent } from './watchGame.ts'

export const countGame = (event: GameEvent, level: AnyLevel) => metrics.count(`game.${event}`, 1, { attributes: describeLevel(level) })
