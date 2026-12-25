const LONGEST_SIDE = 1024

/** Reads a photo the right way up, small enough to be moved around smoothly on a phone. */
export const loadPhoto = async (file: Blob): Promise<ImageBitmap> => {
  const full = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = LONGEST_SIDE / Math.max(full.width, full.height)
  if (scale >= 1) return full
  const small = await createImageBitmap(full, {
    resizeWidth: Math.max(1, Math.round(full.width * scale)),
    resizeHeight: Math.max(1, Math.round(full.height * scale)),
    resizeQuality: 'high',
  })
  full.close()
  return small
}
