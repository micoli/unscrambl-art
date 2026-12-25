import { mirrored, parsePicture } from './parsePicture.ts'

export const heart = parsePicture(
  mirrored(['......', '..RRR.', '.RPPRR', '.RPWPR', '.RPPPP', '.RPPPP', '.RRPPP', '..RRPP', '...RRP', '....RR', '.....R', '......']),
  { '.': '#d3c1f7', R: '#ea4c86', P: '#ff9ec4', W: '#fffafc' },
)
