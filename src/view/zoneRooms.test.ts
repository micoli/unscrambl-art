import { expect, it } from 'vitest'
import { zonesOf } from '../rules/zones.ts'
import { zoneRooms } from './zoneRooms.ts'

it('finds the largest square of each part of a zone', () => {
  const picture = { width: 4, height: 3, palette: ['#ff0000', '#00ff00'], backings: [0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1] }
  expect(zoneRooms(picture, zonesOf(picture))).toEqual([
    [
      { x: 0, y: 0, width: 2, height: 2 },
      { x: 2, y: 2, width: 1, height: 1 },
    ],
    [
      { x: 2, y: 0, width: 2, height: 2 },
      { x: 0, y: 2, width: 1, height: 1 },
    ],
  ])
})
