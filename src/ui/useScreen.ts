import { useEffect, useState } from 'react'
import type { Way } from '../library/mode.ts'

export type Screen = { name: 'home' } | { name: 'import' } | { name: 'play'; id: string; way: Way }

const HOME: Screen = { name: 'home' }

const shown = (): Screen => (history.state as Screen | null) ?? HOME

/** Screens live in the browser history, so that the back button of a phone goes home instead of leaving the game. */
export const useScreen = () => {
  const [screen, setScreen] = useState(shown)

  useEffect(() => {
    const follow = () => setScreen(shown())
    addEventListener('popstate', follow)
    return () => removeEventListener('popstate', follow)
  }, [])

  const open = (next: Screen) => {
    if (screen.name === 'home') history.pushState(next, '')
    else history.replaceState(next, '')
    setScreen(next)
  }

  return { screen, open, goHome: () => history.back() }
}
