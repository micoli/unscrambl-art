import { lighter } from './colour.ts'
import type { Box, Point } from './geometry.ts'
import type { Track } from './track.ts'

type Context = CanvasRenderingContext2D

const panel = (context: Context, box: Box, grow: number, radius: number, colour: string) => {
  context.fillStyle = colour
  context.beginPath()
  context.roundRect(box.x - grow, box.y - grow, box.width + 2 * grow, box.height + 2 * grow, radius)
  context.fill()
}

const tape = (context: Context, at: Point, angle: number, colour: string) => {
  context.save()
  context.translate(at.x, at.y)
  context.rotate(angle)
  context.globalAlpha = 0.85
  context.fillStyle = colour
  context.fillRect(-24, -8, 48, 16)
  context.fillStyle = 'rgba(255, 255, 255, 0.55)'
  for (let x = -18; x < 24; x += 11) {
    context.beginPath()
    context.arc(x, 0, 2.6, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()
}

export const paintCard = (context: Context, board: Box) => {
  panel(context, { ...board, y: board.y + 5 }, 8, 16, 'rgba(196, 120, 170, 0.28)')
  panel(context, board, 8, 16, '#ffffff')
}

export const paintTapes = (context: Context, board: Box) => {
  tape(context, { x: board.x + 16, y: board.y - 4 }, -0.45, '#ffb3d1')
  tape(context, { x: board.x + board.width - 16, y: board.y - 4 }, 0.45, '#b9e6d3')
}

export const paintBacking = (context: Context, colour: string, box: Box) => {
  context.fillStyle = lighter(colour, 0.22)
  context.fillRect(box.x, box.y, box.width + 0.5, box.height + 0.5)
}

export const paintHollow = (context: Context, box: Box) => {
  context.fillStyle = 'rgba(91, 42, 94, 0.2)'
  context.beginPath()
  context.arc(box.x + box.width / 2, box.y + box.height / 2, box.width * 0.17, 0, Math.PI * 2)
  context.fill()
}

const strokeLoop = (context: Context, track: Track, width: number, colour: string) => {
  context.strokeStyle = colour
  context.lineWidth = width
  context.beginPath()
  for (let distance = 0; distance < track.length; distance += 4) {
    const point = track.at(distance)
    context.lineTo(point.x, point.y)
  }
  context.closePath()
  context.stroke()
}

export const paintBelt = (context: Context, track: Track, travelled: number, tense: boolean) => {
  context.save()
  context.translate(0, 5)
  strokeLoop(context, track, track.band + 8, 'rgba(196, 120, 170, 0.3)')
  context.restore()
  strokeLoop(context, track, track.band + 8, '#ffffff')
  strokeLoop(context, track, track.band, tense ? '#ff9d9d' : '#d9c2f5')
  context.strokeStyle = 'rgba(255, 255, 255, 0.75)'
  context.lineWidth = 2.5
  context.lineCap = 'round'
  context.lineJoin = 'round'
  const reach = track.band * 0.17
  const count = Math.round(track.length / 40)
  for (let index = 0; index < count; index++) {
    const distance = travelled + (index * track.length) / count
    const at = track.at(distance)
    const ahead = track.at(distance + 3)
    context.save()
    context.translate(at.x, at.y)
    context.rotate(Math.atan2(ahead.y - at.y, ahead.x - at.x))
    context.beginPath()
    context.moveTo(-reach / 2, -reach)
    context.lineTo(reach / 2, 0)
    context.lineTo(-reach / 2, reach)
    context.stroke()
    context.restore()
  }
}

export const paintLoad = (context: Context, belt: Box, band: number, load: number, capacity: number, tense: boolean) => {
  const thickness = band * 0.65
  const bar = { x: belt.x + belt.width * 0.24, y: belt.y + (belt.height - thickness) / 2, width: belt.width * 0.52, height: thickness }
  panel(context, bar, 0, thickness / 2, '#ffffff')
  const share = Math.min(1, load / capacity)
  if (share > 0) panel(context, { ...bar, width: Math.max(thickness, bar.width * share) }, 0, thickness / 2, tense ? '#ff8f9f' : '#ffb8d6')
  context.fillStyle = '#7a4a80'
  context.font = `600 ${thickness * 0.72}px "Fredoka Variable", sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(`${load} / ${capacity}`, bar.x + bar.width / 2, bar.y + thickness * 0.54)
}

export const paintSparkle = (context: Context, at: Point, size: number, age: number) => {
  const reach = size * (0.4 + age * 0.7)
  context.save()
  context.translate(at.x, at.y)
  context.globalAlpha = 1 - age
  context.fillStyle = '#ffffff'
  context.beginPath()
  for (let index = 0; index < 8; index++) {
    const angle = (index * Math.PI) / 4
    const radius = index % 2 ? reach * 0.22 : reach
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
  }
  context.fill()
  context.restore()
}

export const paintHint = (context: Context, boxes: readonly Box[], target: Box, time: number) => {
  const pulse = 0.5 + 0.5 * Math.sin(time / 180)
  context.fillStyle = `rgba(255, 255, 255, ${0.15 + pulse * 0.4})`
  for (const box of boxes) context.fillRect(box.x, box.y, box.width, box.height)
  context.strokeStyle = '#ff4f94'
  context.lineWidth = 3
  context.beginPath()
  context.arc(target.x + target.width / 2, target.y + target.height / 2, target.width * (0.7 + pulse * 0.35), 0, Math.PI * 2)
  context.stroke()
}
