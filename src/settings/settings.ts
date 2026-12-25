export interface Settings {
  sounds: boolean
  vibrations: boolean
  /** Draws a shape on each colour, for players who confuse some of them. */
  symbols: boolean
}

export const DEFAULTS: Settings = { sounds: true, vibrations: true, symbols: false }

export const parseSettings = (text: string | null): Settings => {
  if (!text) return DEFAULTS
  try {
    const saved = JSON.parse(text)
    const known = (Object.keys(DEFAULTS) as (keyof Settings)[]).filter((name) => typeof saved?.[name] === 'boolean')
    return { ...DEFAULTS, ...Object.fromEntries(known.map((name) => [name, saved[name]])) }
  } catch {
    return DEFAULTS
  }
}
