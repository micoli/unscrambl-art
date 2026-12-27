export type Stars = 1 | 2 | 3

const THREE_STARS = 1.25
const TWO_STARS = 1.7

/** Compares the touches of the player with those of the proof. A larger belt costs the third star. */
export const starsFor = (touches: number, proof: number, extended: boolean): Stars => {
  if (touches <= Math.ceil(proof * THREE_STARS) && !extended) return 3
  return touches <= Math.ceil(proof * TWO_STARS) ? 2 : 1
}

const TWO_STARS_SLIPS = 2

/** Counts the hints and the mistakes of a mystery colouring. */
export const starsForMystery = (slips: number): Stars => {
  if (slips === 0) return 3
  return slips <= TWO_STARS_SLIPS ? 2 : 1
}
