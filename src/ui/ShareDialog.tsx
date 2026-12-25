import { useRef, useState } from 'react'
import { texts } from '../i18n/texts.ts'
import type { AnyLevel } from '../library/library.ts'
import { linkTo } from '../library/shareLink.ts'
import { Dialog } from './Dialog.tsx'

interface Props {
  level: AnyLevel
  onClose: () => void
}

export const ShareDialog = ({ level, onClose }: Props) => {
  const field = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const link = linkTo(level)
  const canSend = typeof navigator.share === 'function'

  const copy = () => {
    field.current!.select()
    // The modern clipboard is missing outside HTTPS, such as on the local network.
    setCopied(document.execCommand('copy'))
  }

  // Closing the share sheet of the phone counts as an error, and calls for nothing.
  const send = () => navigator.share({ title: 'Unscrambl’Art', text: texts.shareMessage, url: link }).catch(() => {})

  return (
    <Dialog mood="calm" title={texts.shareTitle} text={texts.shareText}>
      <input ref={field} className="link" readOnly value={link} aria-label={texts.shareTitle} />
      {canSend && <button onClick={send}>{texts.send}</button>}
      <button className={canSend ? 'quiet' : undefined} onClick={copy}>
        {copied ? texts.copied : texts.copy}
      </button>
      <button className="quiet" onClick={onClose}>
        {texts.close}
      </button>
    </Dialog>
  )
}
