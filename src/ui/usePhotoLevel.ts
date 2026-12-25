import { useEffect, useState } from 'react'
import { makeLevelApart } from '../levels/makeLevelApart.ts'
import type { Level, Picture } from '../rules/level.ts'
import type { Wishes } from '../rules/makeLevel.ts'

const PAUSE = 250

/** The proved level of a picture, or null while it is being made. */
export const usePhotoLevel = (picture: Picture | null, wishes: Wishes) => {
  const [level, setLevel] = useState<Level | null>(null)

  useEffect(() => {
    setLevel(null)
    if (!picture) return
    const stopping = new AbortController()
    const timer = setTimeout(async () => setLevel(await makeLevelApart(picture, wishes, stopping.signal)), PAUSE)
    return () => {
      clearTimeout(timer)
      stopping.abort()
    }
  }, [picture, wishes])

  return level
}
