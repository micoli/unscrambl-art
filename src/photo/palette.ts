import { gap, type Lab } from './oklab.ts'

/** Two colours of a picture are never closer than this, so that gems can be told apart. */
export const LEAST_GAP = 0.09

const FIRST_CLUSTERS = 20
const ROUNDS = 8

interface Cluster {
  colour: Lab
  count: number
}

export const nearest = (palette: readonly Lab[], colour: Lab) =>
  palette.reduce((best, candidate, index) => (gap(candidate, colour) < gap(palette[best]!, colour) ? index : best), 0)

/** Starts from colours as far apart as possible, so that small vivid details get their own. */
const farthestColours = (colours: readonly Lab[]) => {
  const chosen = [colours[0]!]
  const distances = colours.map((colour) => gap(colour, chosen[0]!))
  while (chosen.length < FIRST_CLUSTERS) {
    const farthest = distances.indexOf(Math.max(...distances))
    if (distances[farthest] === 0) break
    const next = colours[farthest]!
    chosen.push(next)
    colours.forEach((colour, index) => {
      distances[index] = Math.min(distances[index]!, gap(colour, next))
    })
  }
  return chosen
}

const clustersOf = (colours: readonly Lab[], centres: readonly Lab[]): Cluster[] => {
  const sums = centres.map(() => [0, 0, 0, 0] as [number, number, number, number])
  for (const colour of colours) {
    const sum = sums[nearest(centres, colour)]!
    sum[0] += colour[0]
    sum[1] += colour[1]
    sum[2] += colour[2]
    sum[3]++
  }
  return sums.filter(([, , , count]) => count > 0).map(([l, a, b, count]) => ({ colour: [l / count, a / count, b / count], count }))
}

const merged = (a: Cluster, b: Cluster): Cluster => {
  const count = a.count + b.count
  const blend = (channel: 0 | 1 | 2) => (a.colour[channel] * a.count + b.colour[channel] * b.count) / count
  return { colour: [blend(0), blend(1), blend(2)], count }
}

/** What the picture loses when two clusters become one. The root keeps small vivid areas, such as eyes, from being swallowed. */
const cost = (a: Cluster, b: Cluster) => gap(a.colour, b.colour) ** 2 * Math.sqrt((a.count * b.count) / (a.count + b.count))

const mergeCheapest = (clusters: readonly Cluster[], price: (a: Cluster, b: Cluster) => number) => {
  let pair: [Cluster, Cluster] = [clusters[0]!, clusters[1]!]
  for (const [index, a] of clusters.entries()) {
    for (const b of clusters.slice(index + 1)) if (price(a, b) < price(...pair)) pair = [a, b]
  }
  return [...clusters.filter((cluster) => !pair.includes(cluster)), merged(...pair)]
}

const closest = (clusters: readonly Cluster[]) =>
  Math.min(...clusters.flatMap((a, index) => clusters.slice(index + 1).map((b) => gap(a.colour, b.colour))))

/** At most the wanted number of colours, fewer when the photo has too few that differ. */
export const paletteOf = (colours: readonly Lab[], wanted: number): Lab[] => {
  let centres = farthestColours(colours)
  let clusters = clustersOf(colours, centres)
  for (let round = 0; round < ROUNDS; round++) {
    centres = clusters.map(({ colour }) => colour)
    clusters = clustersOf(colours, centres)
  }
  while (clusters.length > 1) {
    // Lookalikes go first, so that none of the wanted colours is wasted on them.
    if (closest(clusters) < LEAST_GAP) clusters = mergeCheapest(clusters, (a, b) => gap(a.colour, b.colour))
    else if (clusters.length > wanted) clusters = mergeCheapest(clusters, cost)
    else break
  }
  return clusters.map(({ colour }) => colour)
}
