import { currentSettings } from '../settings/storage.ts'
import { note, openAudio, pitchOf } from './sounds.ts'

const HIGHEST_STEP = 12
const LEAST_PAUSE = 55

let step = 0
let lastLanding = 0

const vibrate = (pattern: number | number[]) => {
  if (currentSettings().vibrations) navigator.vibrate?.(pattern)
}

/** What the player hears and feels, unless turned off. */
export const feel = {
  prepare: () => {
    if (currentSettings().sounds) openAudio()
  },
  lift: () => {
    step = 0
    vibrate(12)
    if (currentSettings().sounds) note(pitchOf(0) / 2, { lasts: 0.13, loud: 0.8, glide: 1.5 })
  },
  /** Gems landing one after the other climb the scale. */
  land: () => {
    const now = performance.now()
    if (now - lastLanding < LEAST_PAUSE) return
    lastLanding = now
    if (currentSettings().sounds) note(pitchOf(Math.min(step++, HIGHEST_STEP)), { lasts: 0.28, loud: 0.55 })
  },
  refuse: () => {
    vibrate([25, 35, 25])
    if (currentSettings().sounds) note(pitchOf(0) / 2, { lasts: 0.2, loud: 0.6, glide: 0.8 })
  },
  stuck: () => {
    vibrate([40, 60, 40])
    if (!currentSettings().sounds) return
    note(pitchOf(2) / 2, { lasts: 0.3 })
    note(pitchOf(0) / 2, { after: 0.2, lasts: 0.45, glide: 0.94 })
  },
  win: () => {
    vibrate([20, 50, 20, 50, 60])
    if (!currentSettings().sounds) return
    ;[0, 2, 3, 5, 7].forEach((rung, index) => note(pitchOf(rung), { after: index * 0.11, lasts: 0.55, loud: 0.8 }))
  },
}
