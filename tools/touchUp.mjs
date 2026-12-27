/** Paints cells by hand over a picture, each digit of the rows being a colour of its palette, and changes some of these colours. */
export const touchUp = (picture, patches = [], repaint = {}) => {
  const backings = [...picture.backings]
  for (const { x, y, rows } of patches) {
    rows.forEach((row, down) => {
      ;[...row].forEach((colour, across) => {
        backings[(y + down) * picture.width + x + across] = Number(colour)
      })
    })
  }
  return { ...picture, backings, palette: picture.palette.map((colour, index) => repaint[index] ?? colour) }
}

/** Gives a colour of their own to the areas that share the colour of the background but are closed off by an outline. */
export const fillEnclosed = (picture, colour) => {
  const { width, height, backings } = picture
  const background = backings[0]
  const outside = new Set([0])
  for (const cell of outside) {
    const column = cell % width
    const around = [
      ...(column > 0 ? [cell - 1] : []),
      ...(column < width - 1 ? [cell + 1] : []),
      ...(cell >= width ? [cell - width] : []),
      ...(cell < width * (height - 1) ? [cell + width] : []),
    ]
    for (const other of around) if (backings[other] === background) outside.add(other)
  }
  return { ...picture, backings: backings.map((own, cell) => (own === background && !outside.has(cell) ? colour : own)) }
}
