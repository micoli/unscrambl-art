import { createStore } from '../library/createStore.ts'
import { parseSettings } from './settings.ts'

export const {
  current: currentSettings,
  update: updateSettings,
  use: useSettings,
} = createStore('unscrambl-art.settings.v1', parseSettings)
