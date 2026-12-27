import { texts } from '../i18n/texts.ts'
import { FORMATS, type Format } from '../pictures/album.ts'

interface Props {
  value: Format
  onChange: (value: Format) => void
}

export const FormatChoice = ({ value, onChange }: Props) => (
  <div className="formats">
    <div className="options" role="radiogroup" aria-label={texts.format}>
      {FORMATS.map((format) => (
        <button key={format} role="radio" aria-checked={format === value} onClick={() => onChange(format)}>
          {texts.formats[format]}
        </button>
      ))}
    </div>
    {value === 'large' && <p className="tip">{texts.largeTip}</p>}
  </div>
)
