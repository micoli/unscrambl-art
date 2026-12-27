import { texts } from '../i18n/texts.ts'
import { FORMATS, type Format } from '../pictures/album.ts'
import { IconOptions } from './IconOptions.tsx'

interface Props {
  value: Format
  onChange: (value: Format) => void
}

export const FormatChoice = ({ value, onChange }: Props) => (
  <div className="formats">
    <IconOptions label={texts.format} options={FORMATS} names={texts.formats} value={value} onChange={onChange} />
    {value === 'large' && <p className="tip">{texts.largeTip}</p>}
  </div>
)
