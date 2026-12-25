import { useSyncExternalStore } from 'react'
import { installPrompt } from '../offline/installPrompt.ts'

/** Safari has no install button to offer, only its share menu. */
const byHand = 'standalone' in navigator && navigator.standalone === false && isSecureContext

export const useInstall = () => {
  const offered = useSyncExternalStore(installPrompt.subscribe, installPrompt.current)
  return { install: offered && installPrompt.show, byHand }
}
