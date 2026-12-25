import type { Picture } from '../../rules/level.ts'

/** Reads a picture drawn with one character per cell. */
export const parsePicture = (rows: readonly string[], colours: Record<string, string>): Picture => {
  const width = rows[0]?.length ?? 0
  const keys = Object.keys(colours)
  const backings = rows.flatMap((row, line) => {
    if (row.length !== width) throw new Error(`Row ${line} has ${row.length} cells instead of ${width}`)
    return [...row].map((key) => {
      const colour = keys.indexOf(key)
      if (colour < 0) throw new Error(`Unknown colour "${key}" in row ${line}`)
      return colour
    })
  })
  return { width, height: rows.length, palette: Object.values(colours), backings }
}

export const mirrored = (rows: readonly string[]) => rows.map((row) => row + [...row].reverse().join(''))
