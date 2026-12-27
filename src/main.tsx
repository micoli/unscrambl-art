import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka'
import './offline/installPrompt.ts'
import { newVersion } from './offline/newVersion.ts'
import './ui/game.css'
import { startSentry } from './telemetry/startSentry.ts'
import { App } from './ui/App.tsx'

startSentry()

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then(newVersion.follow)
    .catch(() => {})
}
