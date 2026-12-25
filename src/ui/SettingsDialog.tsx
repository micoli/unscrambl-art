import { feel } from '../feel/feel.ts'
import { texts } from '../i18n/texts.ts'
import type { Settings } from '../settings/settings.ts'
import { updateSettings, useSettings } from '../settings/storage.ts'
import { Dialog } from './Dialog.tsx'
import { Toggle } from './Toggle.tsx'
import { useInstall } from './useInstall.ts'

const canVibrate = 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches
const NAMES: readonly (keyof Settings)[] = canVibrate ? ['sounds', 'vibrations', 'symbols'] : ['sounds', 'symbols']

export const SettingsDialog = ({ onClose }: { onClose: () => void }) => {
  const settings = useSettings()
  const { install, byHand } = useInstall()

  const change = (name: keyof Settings, on: boolean) => {
    updateSettings((now) => ({ ...now, [name]: on }))
    if (on && name !== 'symbols') feel.lift()
  }

  return (
    <Dialog mood="calm" title={texts.settings} text={byHand ? texts.installByHand : texts.symbolsHelp}>
      {NAMES.map((name) => (
        <Toggle key={name} label={texts.settingNames[name]} on={settings[name]} onChange={(on) => change(name, on)} />
      ))}
      {install && <button onClick={install}>{texts.install}</button>}
      <button className="quiet" onClick={onClose}>
        {texts.close}
      </button>
    </Dialog>
  )
}
