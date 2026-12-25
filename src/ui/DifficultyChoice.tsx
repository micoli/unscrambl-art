import { texts } from '../i18n/texts.ts'
import { DIFFICULTIES, type Difficulty } from '../photo/difficulty.ts'

interface Props {
  value: Difficulty
  onChange: (value: Difficulty) => void
}

export const DifficultyChoice = ({ value, onChange }: Props) => (
  <div className="difficulties" role="radiogroup" aria-label={texts.difficulty}>
    {DIFFICULTIES.map((difficulty) => (
      <button key={difficulty} role="radio" aria-checked={difficulty === value} onClick={() => onChange(difficulty)}>
        {texts.difficulties[difficulty]}
      </button>
    ))}
  </div>
)
