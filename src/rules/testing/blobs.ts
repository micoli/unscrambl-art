import type { Picture } from '../level.ts'
import type { Random } from '../random.ts'

/** A random picture made of a few plain areas. */
export const blobs = (size: number, colours: number, random: Random): Picture => {
  const seeds = Array.from({ length: colours * 2 }, (_, index) => ({ x: random() * size, y: random() * size, colour: index % colours }))
  const backings = Array.from({ length: size * size }, (_, cell) => {
    const distance = (seed: { x: number; y: number }) => (seed.x - (cell % size)) ** 2 + (seed.y - Math.floor(cell / size)) ** 2
    return seeds.reduce((nearest, seed) => (distance(seed) < distance(nearest) ? seed : nearest)).colour
  })
  return { width: size, height: size, palette: Array.from({ length: colours }, String), backings }
}
