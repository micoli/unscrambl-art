import { mirrored, parsePicture } from './parsePicture.ts'

export const heart = parsePicture(
  mirrored(['......', '..RRR.', '.RPPRR', '.RPWPR', '.RPPPP', '.RPPPP', '.RRPPP', '..RRPP', '...RRP', '....RR', '.....R', '......']),
  { '.': '#d3c1f7', R: '#ea4c86', P: '#ff9ec4', W: '#fffafc' },
)

export const rainbow = parsePicture(
  mirrored([
    '..........',
    '......RRRR',
    '....RRRRRR',
    '...RRROOOO',
    '..RRROOOOO',
    '..RROOOYYY',
    '.RRROOYYYY',
    '.RROOYYYGG',
    '.RROOYYGGG',
    '.RROOYGGVV',
    '.RROOYGVVV',
    '.WWWOYGVV.',
    'WWWWWWGVV.',
    'WWWWWWWW..',
    '.WWWWWWW..',
    '..........',
  ]),
  { '.': '#97d3f7', R: '#ff7693', O: '#ffad60', Y: '#ffe373', G: '#7bd6a3', V: '#b48cf3', W: '#ffffff' },
)

export const castle = parsePicture(
  mirrored([
    '.........Y',
    '........VV',
    '..Y....VVV',
    '..V....VVV',
    '.VVV..VVVV',
    '.VVV..WWWW',
    'VVVVV.WWKK',
    '.WWW..WWKK',
    '.WKW..WWWW',
    '.WKW..PPPP',
    '.WWWW.WWWW',
    '.WWWWWWWWW',
    '.WWWWWWWWW',
    '.WKWWKKWWW',
    '.WKWWKKWPP',
    '.WWWWWWPPP',
    '.WWWWWWPPP',
    'GWWWWWWPPP',
    'GGGGGGGPPP',
    'GGGGGGGGGG',
  ]),
  { '.': '#aedcfb', Y: '#ffc53d', V: '#a87bea', W: '#fff0f6', K: '#6b4a7d', P: '#ff8fbd', G: '#6cc795' },
)
