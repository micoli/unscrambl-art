import { mirrored, parsePicture } from './parsePicture.ts'

export const kitten = parsePicture(
  mirrored([
    '.........',
    '..K....Y.',
    '.KWK..YYY',
    '.KWWK..Y.',
    '.KPWWKKKK',
    '.KPPWWWWW',
    '.KPWWWWWW',
    '.KWWWWWWW',
    'KWWWWWWWW',
    'KWWKKWWWW',
    'KWWKKWWWW',
    'KWWKKWWWP',
    'KPPWWWWWK',
    'KPPWWWKKW',
    '.KWWWWWWW',
    '..KKKKKKK',
    '..RRRRRYY',
    '..RRRR.YY',
  ]),
  { '.': '#8ecdf2', K: '#6b4a7d', W: '#fff3e2', P: '#ff9ec4', R: '#ef4f86', Y: '#ffc94d' },
)
