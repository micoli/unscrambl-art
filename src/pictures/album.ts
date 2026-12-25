import type { Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { bunny, kitten, panda } from './animals.ts'
import { castle, heart, rainbow } from './dreams.ts'
import { butterfly, daisy, mushroom } from './garden.ts'
import { cupcake, iceCream, strawberry } from './sweets.ts'

export const THEMES = ['dreams', 'sweets', 'garden', 'animals'] as const
export type Theme = (typeof THEMES)[number]

const PICTURES = {
  dreams: { heart, rainbow, castle },
  sweets: { strawberry, cupcake, iceCream },
  garden: { daisy, mushroom, butterfly },
  animals: { kitten, bunny, panda },
} satisfies Record<Theme, Record<string, Picture>>

type NamesOf<Pages> = Pages extends Record<string, infer Page> ? (Page extends unknown ? keyof Page : never) : never
export type AlbumId = NamesOf<typeof PICTURES>

export interface AlbumLevel {
  id: AlbumId
  theme: Theme
  picture: Picture
  wishes: Wishes
}

/** Each page of a theme is a little harder than the one before. */
const CAPACITIES = [60, 50, 40]

export const ALBUM: readonly AlbumLevel[] = THEMES.flatMap((theme) =>
  Object.entries(PICTURES[theme]).map(([id, picture], index) => ({
    id: id as AlbumId,
    theme,
    picture,
    wishes: { capacity: CAPACITIES[index]!, forgiving: true },
  })),
)

export const pageOf = (theme: Theme) => ALBUM.filter((level) => level.theme === theme)
