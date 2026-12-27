import { texts } from '../i18n/texts.ts'
import { type ModeChoice as Choice, MODES } from '../library/mode.ts'
import { VARIANTS } from '../rules/colouring.ts'
import { IconOptions } from './IconOptions.tsx'

interface Props {
  value: Choice
  onChange: (value: Choice) => void
}

export const ModeChoice = ({ value, onChange }: Props) => (
  <div className="formats modes">
    <IconOptions
      label={texts.mode}
      options={MODES}
      names={texts.modes}
      value={value.mode}
      onChange={(mode) => onChange({ ...value, mode })}
    />
    {value.mode === 'colouring' && (
      <>
        <IconOptions
          label={texts.variant}
          options={VARIANTS}
          names={texts.variants}
          value={value.variant}
          onChange={(variant) => onChange({ ...value, variant })}
        />
        <p className="tip">{texts.colouringTip}</p>
      </>
    )}
  </div>
)
