import { useEffect } from 'react'
import { addPhoto } from '../library/library.ts'
import { decodeGift } from '../library/shareCode.ts'
import { GIFT_MARK } from '../library/shareLink.ts'
import { currentLibrary, updateLibrary } from '../library/storage.ts'

/** Keeps the picture of the link the page was opened with, then plays it. */
export const useGift = (onGift: (id: string) => void, onBroken: () => void) => {
  useEffect(() => {
    const receive = () => {
      if (!location.hash.startsWith(GIFT_MARK)) return
      const gift = decodeGift(location.hash.slice(GIFT_MARK.length))
      history.replaceState(null, '', location.pathname + location.search)
      if (!gift) return onBroken()
      const { library, photo } = addPhoto(currentLibrary(), 'gift', gift.picture, gift.wishes)
      updateLibrary(() => library)
      onGift(photo.id)
    }
    receive()
    addEventListener('hashchange', receive)
    return () => removeEventListener('hashchange', receive)
  }, [])
}
