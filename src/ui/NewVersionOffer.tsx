import { useSyncExternalStore } from 'react'
import { texts } from '../i18n/texts.ts'
import { newVersion } from '../offline/newVersion.ts'
import { Icon } from './Icon.tsx'

export const NewVersionOffer = () => {
  const offered = useSyncExternalStore(newVersion.subscribe, newVersion.current)
  if (!offered) return null

  return (
    <aside className="offer" role="status">
      <img src="./icon.svg" alt="" />
      <div>
        <strong>{texts.newVersionTitle}</strong>
        <p>{texts.newVersionText}</p>
      </div>
      <button className="accept" onClick={newVersion.load}>
        {texts.newVersionLoad}
      </button>
      <button className="refuse" aria-label={texts.close} onClick={newVersion.postpone}>
        <Icon name="close" />
      </button>
    </aside>
  )
}
