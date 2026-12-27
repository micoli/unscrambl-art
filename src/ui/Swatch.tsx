import { inkOn } from '../view/colour.ts'
import { SwatchSymbol } from './SwatchSymbol.tsx'

interface Props {
  colour: number
  palette: readonly string[]
  /** The number of the colour, or how many cells its pot holds. */
  text: string
  label: string
  symbol: boolean
  chosen: boolean
  empty: boolean
  onChoose: () => void
}

export const Swatch = ({ colour, palette, text, label, symbol, chosen, empty, onChoose }: Props) => (
  <button
    className={`swatch ${text.length > 3 ? 'long' : ''}`}
    role="radio"
    aria-checked={chosen}
    aria-label={label}
    disabled={empty}
    style={{ background: palette[colour], color: inkOn(palette[colour]!) }}
    onClick={onChoose}
  >
    {symbol && !empty && <SwatchSymbol colour={colour} palette={palette} />}
    {empty ? '✓' : text}
  </button>
)
