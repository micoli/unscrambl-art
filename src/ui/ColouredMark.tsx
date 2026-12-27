import { texts } from '../i18n/texts.ts'

export const ColouredMark = ({ coloured }: { coloured: boolean }) => (
  <span className={`coloured ${coloured ? 'won' : ''}`}>{coloured ? texts.coloured : texts.toColour}</span>
)
