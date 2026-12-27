import type { Format } from '../pictures/album.ts'
import { createStore } from './createStore.ts'

const parseFormat = (text: string | null): Format => (text === JSON.stringify('large') ? 'large' : 'classic')

export const { update: updateFormat, use: useFormat } = createStore('unscrambl-art.format.v1', parseFormat)
