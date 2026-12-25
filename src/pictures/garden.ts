import { mirrored, parsePicture } from './parsePicture.ts'

export const daisy = parsePicture(
  mirrored([
    '........',
    '......LP',
    '...LP.LP',
    '..LPPPPP',
    '..PPPPPP',
    '...PPPYY',
    '.LPPPYYY',
    '.LPPPYYY',
    '...PPPYY',
    '..PPPPPP',
    '..LPPPPP',
    '...LP.LP',
    '.......G',
    '..GG...G',
    '..GGGG.G',
    '....GGGG',
  ]),
  { '.': '#8fd0f5', L: '#ffe3ef', P: '#ff86b7', Y: '#ffc53d', G: '#4fb583' },
)

export const mushroom = parsePicture(
  mirrored([
    '........',
    '.....RRR',
    '...RRRRW',
    '..RRRRWW',
    '.RWWRRWW',
    '.RWWRRRR',
    'RRRRRRRR',
    'RRRRWWRR',
    'RRRRWWRR',
    '.DDDDDDD',
    '...SSSSS',
    '...SKSSS',
    '...SKSSS',
    '...PPSSK',
    'GG.SSSSS',
    'GGGGGGGG',
  ]),
  { '.': '#c5e8ff', R: '#f2607d', W: '#fffaf2', D: '#b03a68', S: '#f8d7a4', K: '#6b4a7d', P: '#ff9fbf', G: '#5dbd86' },
)

export const butterfly = parsePicture(
  mirrored([
    '......K..',
    '.......K.',
    '.VVV...K.',
    'VVPPVV..K',
    'VPPPPVV.K',
    'VPYYPPPVK',
    'VPYYYPPVK',
    'VPPYYPPVK',
    '.VPPPPPVK',
    '..VVVVVVK',
    '..VPPPPVK',
    '.VPPYYPVK',
    '.VPYYPPVK',
    '.VPPPPV.K',
    '..VPPV..K',
    '...VV....',
  ]),
  { '.': '#c6f1dd', K: '#5f4175', V: '#ac7ef0', P: '#ff8fc0', Y: '#ffd357' },
)
