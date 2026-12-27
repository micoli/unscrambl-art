import type { Variant } from '../rules/colouring.ts'
import { createStore } from './createStore.ts'

export const MODES = ['sorting', 'colouring'] as const
export type Mode = (typeof MODES)[number]

/** How a picture is played: the mode, and the variant when it has some. */
export type Way = 'sorting' | Variant

export interface ModeChoice {
  mode: Mode
  variant: Variant
}

const DEFAULT: ModeChoice = { mode: 'sorting', variant: 'guided' }

const parseChoice = (text: string | null): ModeChoice => {
  if (!text) return DEFAULT
  try {
    const saved = JSON.parse(text)
    return {
      mode: saved?.mode === 'colouring' ? 'colouring' : 'sorting',
      variant: saved?.variant === 'mystery' ? 'mystery' : 'guided',
    }
  } catch {
    return DEFAULT
  }
}

export const wayOf = ({ mode, variant }: ModeChoice): Way => (mode === 'sorting' ? 'sorting' : variant)

export const { current: currentChoice, update: updateChoice, use: useChoice } = createStore('unscrambl-art.mode.v1', parseChoice)
