import { decodeGift } from '../library/shareCode.ts'
import type { Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { CUT } from './cut.ts'

export type Theme = keyof typeof CUT
type NamesOf<Pages> = Pages extends unknown ? keyof Pages : never
export type PictureName = NamesOf<(typeof CUT)[Theme]>

export interface AlbumLevel {
  id: string
  theme: Theme
  name: PictureName
  picture: Picture
  wishes: Wishes
}

export const THEMES = Object.keys(CUT) as Theme[]

export const ALBUM: readonly AlbumLevel[] = THEMES.flatMap((theme) =>
  Object.entries<string>(CUT[theme]).map(([name, code]) => ({
    id: `${theme}/${name}`,
    theme,
    name: name as PictureName,
    ...decodeGift(code)!,
  })),
)

export const pageOf = (theme: Theme) => ALBUM.filter((level) => level.theme === theme)
