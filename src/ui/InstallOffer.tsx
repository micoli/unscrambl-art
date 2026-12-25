import { texts } from '../i18n/texts.ts'
import { updateRefusal, useRefusal } from '../offline/installOffer.ts'
import { Icon } from './Icon.tsx'
import { useInstall } from './useInstall.ts'

/** Shown only where the game can be installed and is not yet. */
export const InstallOffer = () => {
  const { install, byHand } = useInstall()
  const refused = useRefusal()
  if (refused || (!install && !byHand)) return null

  return (
    <aside className="offer">
      <img src="./icon.svg" alt="" />
      <div>
        <strong>{texts.installTitle}</strong>
        <p>{byHand ? texts.installByHand : texts.installText}</p>
      </div>
      {install && (
        <button className="accept" onClick={install}>
          {texts.installNow}
        </button>
      )}
      <button className="refuse" aria-label={texts.close} onClick={() => updateRefusal(() => true)}>
        <Icon name="close" />
      </button>
    </aside>
  )
}
