import { createStore } from '../library/createStore.ts'

/** Whether the player closed the offer on the home. The settings still have it. */
export const { update: updateRefusal, use: useRefusal } = createStore('unscrambl-art.install-refused.v1', (text) => text === 'true')
