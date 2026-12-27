import type { ReactNode } from 'react'
import { texts } from '../i18n/texts.ts'
import { Confetti } from './Confetti.tsx'
import { Dialog } from './Dialog.tsx'

interface Props {
  text: string
  extra?: ReactNode
  onNext: (() => void) | undefined
  onAgain: () => void
  onShare: () => void
}

export const WonDialog = ({ text, extra, onNext, onAgain, onShare }: Props) => (
  <>
    <Confetti />
    <Dialog mood="delighted" title={texts.wonTitle} text={text} extra={extra}>
      {onNext && <button onClick={onNext}>{texts.next}</button>}
      <div className="pair">
        <button className={onNext && 'quiet'} onClick={onAgain}>
          {texts.again}
        </button>
        <button className="quiet" onClick={onShare}>
          {texts.share}
        </button>
      </div>
    </Dialog>
  </>
)
