import { texts } from '../i18n/texts.ts'
import type { Variant } from '../rules/colouring.ts'
import { Swatch } from './Swatch.tsx'

interface Props {
  variant: Variant
  palette: readonly string[]
  pots: readonly number[]
  chosen: number
  symbols: boolean
  onChoose: (colour: number) => void
}

/** Takes the place of the belt when colouring. */
export const Palette = ({ variant, palette, pots, chosen, symbols, onChoose }: Props) => (
  <div className="palette" role="radiogroup" aria-label={texts.palette}>
    {palette.map((_, colour) => {
      const number = symbols ? '' : `${colour + 1}`
      return (
        <Swatch
          key={colour}
          colour={colour}
          palette={palette}
          text={variant === 'mystery' ? `${pots[colour]}` : number}
          label={texts.swatch(colour + 1, pots[colour]!)}
          symbol={symbols}
          chosen={colour === chosen}
          empty={pots[colour] === 0}
          onChoose={() => onChoose(colour)}
        />
      )
    })}
  </div>
)
