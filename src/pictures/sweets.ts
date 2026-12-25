import { mirrored, parsePicture } from './parsePicture.ts'

export const strawberry = parsePicture(
  mirrored([
    '.......G',
    '....G..G',
    '...GGGGG',
    '..RRGGGG',
    '.RRRRGRR',
    '.RYRRRRR',
    '.RRRRYRR',
    '.RRRRRRR',
    '.DRYRRRY',
    '..RRRRRR',
    '..DRRYRR',
    '...RRRRR',
    '...DRRRY',
    '....DRRR',
    '.....DDR',
    '........',
  ]),
  { '.': '#c3f0dd', G: '#4fb583', R: '#f7607f', D: '#b8326a', Y: '#ffe08a' },
)

export const cupcake = parsePicture(
  mirrored([
    '......CC',
    '......CC',
    '.....PPP',
    '....PPWW',
    '....PYPP',
    '...PPPPP',
    '..PPWWWW',
    '..PPPPYP',
    '.PPYPPPP',
    '.PPPPPPP',
    '..BVBVBV',
    '..BVBVBV',
    '...VBVBV',
    '...VBVBV',
    '...VBVBV',
    '........',
  ]),
  { '.': '#bfe3fb', C: '#e63f74', P: '#ffa0cb', W: '#fff4f8', B: '#cfa9f7', V: '#8a62cc', Y: '#ffd45e' },
)

export const iceCream = parsePicture(
  mirrored([
    '........',
    '.......R',
    '.....SSS',
    '....SSSS',
    '...SSWSS',
    '...SSSSS',
    '..SSSSSS',
    '..MMMMMM',
    '.MMMWMMM',
    '.MMMMMMM',
    '..MMMMMM',
    '..CDCCDC',
    '...CCDDC',
    '...CCDDC',
    '....CCDC',
    '.....CCD',
    '......CC',
    '.......C',
  ]),
  { '.': '#cdbcf6', R: '#e63f74', S: '#ff9cc6', W: '#fff4f8', M: '#7fdcb8', C: '#f3bb6c', D: '#b97538' },
)
