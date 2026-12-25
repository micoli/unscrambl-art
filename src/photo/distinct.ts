import { clamp } from '../view/geometry.ts'
import { gap, inGamut, type Lab } from './oklab.ts'

/** The gap aimed at between any two gems. A palette with many colours may fall a little short. */
const WANTED_GAP = 0.155
const ROUNDS = 200
const DARKEST = 0.36
const LIGHTEST = 0.98
/** How strongly each round pulls a colour back to the one it came from. */
const LOYALTY = 0.02

/** Above this chroma a colour is vivid enough to keep its own tint. */
const VIVID = 0.1
const SHADOW_TINT = { greenRed: 0.045, blueYellow: -0.055 }
const LIGHT_TINT = { greenRed: 0.012, blueYellow: 0.035 }

/** Dull colours lean to plum in the shadows and to cream in the lights, so that they differ by more than lightness. */
const tinted = ([lightness, greenRed, blueYellow]: Lab): Lab => {
  const dullness = clamp(1 - Math.hypot(greenRed, blueYellow) / VIVID, 0, 1)
  const light = clamp((lightness - DARKEST) / (LIGHTEST - DARKEST), 0, 1)
  const blend = (key: 'greenRed' | 'blueYellow') => dullness * (SHADOW_TINT[key] * (1 - light) + LIGHT_TINT[key] * light)
  return [lightness, greenRed + blend('greenRed'), blueYellow + blend('blueYellow')]
}

/** The closest colour a screen can show, at the cost of some vividness. */
const showable = ([lightness, greenRed, blueYellow]: Lab): Lab => {
  const light = clamp(lightness, DARKEST, LIGHTEST)
  for (let share = 1; share > 0; share -= 0.05) {
    const colour: Lab = [light, greenRed * share, blueYellow * share]
    if (inGamut(colour)) return colour
  }
  return [light, 0, 0]
}

const moved = (from: Lab, to: Lab, share: number): Lab => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
  from[2] + (to[2] - from[2]) * share,
]

/** Pushes the colours of a palette apart until gems can be told from one another, moving each as little as it can. */
export const distinct = (palette: readonly Lab[]): Lab[] => {
  const origins = palette.map((colour) => showable(tinted(colour)))
  const colours = [...origins]
  // A dull colour gives way to a vivid one, whose hue matters more to the picture.
  const firmness = palette.map(([, greenRed, blueYellow]) => 0.05 + Math.hypot(greenRed, blueYellow))
  for (let round = 0; round < ROUNDS; round++) {
    let crowded = false
    for (let a = 0; a < colours.length; a++) {
      for (let b = a + 1; b < colours.length; b++) {
        const apart = Math.max(0.001, gap(colours[a]!, colours[b]!))
        if (apart >= WANTED_GAP) continue
        crowded = true
        const push = (WANTED_GAP - apart) / apart
        const [first, second] = [colours[a]!, colours[b]!]
        const yielding = firmness[b]! / (firmness[a]! + firmness[b]!)
        colours[a] = moved(first, second, -push * yielding)
        colours[b] = moved(second, first, -push * (1 - yielding))
      }
    }
    if (!crowded) break
    colours.forEach((colour, index) => {
      colours[index] = showable(moved(colour, origins[index]!, LOYALTY))
    })
  }
  return colours.map(showable)
}
