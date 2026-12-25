import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka'
import './offline/installPrompt.ts'
import './ui/game.css'
import { App } from './ui/App.tsx'

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
}
