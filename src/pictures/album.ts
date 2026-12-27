import { decodeGift } from '../library/shareCode.ts'
import type { Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'
import { CUT } from './cut.ts'
import { CUT_LARGE } from './cutLarge.ts'

export type Theme = keyof typeof CUT
type NamesOf<Pages> = Pages extends unknown ? keyof Pages : never
export type PictureName = NamesOf<(typeof CUT)[Theme]>

export const FORMATS = ['classic', 'large'] as const
export type Format = (typeof FORMATS)[number]

export interface AlbumLevel {
  id: string
  format: Format
  theme: Theme
  name: PictureName
  picture: Picture
  wishes: Wishes
}

export const THEMES = Object.keys(CUT) as Theme[]

export const classicId = ({ theme, name }: Pick<AlbumLevel, 'theme' | 'name'>) => `${theme}/${name}`

const levelOf = (format: Format, theme: Theme, name: PictureName, code: string): AlbumLevel => {
  const id = classicId({ theme, name })
  return { id: format === 'classic' ? id : `${id}@${format}`, format, theme, name, ...decodeGift(code)! }
}

const levelsOf = (format: Format, cut: Record<Theme, Record<string, string>>) =>
  THEMES.flatMap((theme) =>
    // The classic album decides the order in both formats.
    Object.keys(CUT[theme]).flatMap((name) => {
      const code = cut[theme][name]
      return code ? [levelOf(format, theme, name as PictureName, code)] : []
    }),
  )

export const ALBUMS: Record<Format, readonly AlbumLevel[]> = { classic: levelsOf('classic', CUT), large: levelsOf('large', CUT_LARGE) }

export const pageOf = (theme: Theme, format: Format = 'classic') => ALBUMS[format].filter((level) => level.theme === theme)
