import { createStore } from './createStore.ts'
import { parseLibrary } from './parseLibrary.ts'

export const { current: currentLibrary, update: updateLibrary, use: useLibrary } = createStore('unscrambl-art.library.v1', parseLibrary)
