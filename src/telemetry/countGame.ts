import { metrics } from '@sentry/react'
import type { AnyLevel } from '../library/library.ts'
import type { Way } from '../library/mode.ts'
import { describeLevel } from './describeLevel.ts'
import type { GameEvent } from './watchGame.ts'

export const countGame = (event: GameEvent, level: AnyLevel, way: Way) =>
  metrics.count(`game.${event}`, 1, { attributes: { ...describeLevel(level), mode: way } })
