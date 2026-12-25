import { texts } from '../i18n/texts.ts'
import { Bunny } from './Bunny.tsx'
import { PhotoButton } from './PhotoButton.tsx'

interface Props {
  failed: boolean
  onPick: (files: File[]) => void
}

export const PhotoSource = ({ failed, onPick }: Props) => (
  <div className="source">
    <Bunny mood={failed ? 'worried' : 'calm'} />
    <p role="status">{failed ? texts.photoUnreadable : texts.photoIntro}</p>
    <PhotoButton label={texts.choosePhoto} onPick={onPick} />
    <PhotoButton label={texts.takePhoto} camera quiet onPick={onPick} />
    <small>{texts.photoPrivacy}</small>
  </div>
)
