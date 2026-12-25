import { centre, type Point } from './geometry.ts'

const SLACK = 9

export interface GestureHandlers {
  tap: (at: Point) => void
  pan: (x: number, y: number) => void
  zoom: (factor: number, around: Point) => void
}

const middle = (a: Point, b: Point) => centre({ x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y })
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/** Tells a tap from a drag and a pinch. Returns the function that stops listening. */
export const listenToGestures = (element: HTMLElement, handlers: GestureHandlers) => {
  const fingers = new Map<number, Point>()
  let start: Point | null = null
  const stopping = new AbortController()
  const { signal } = stopping

  const position = (event: MouseEvent): Point => {
    const box = element.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  const down = (event: PointerEvent) => {
    element.setPointerCapture(event.pointerId)
    fingers.set(event.pointerId, position(event))
    start = fingers.size === 1 ? position(event) : null
  }

  const move = (event: PointerEvent) => {
    const before = fingers.get(event.pointerId)
    if (!before) return
    const after = position(event)
    const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1]
    if (other) {
      const from = middle(before, other)
      const to = middle(after, other)
      handlers.zoom(distance(after, other) / Math.max(1, distance(before, other)), to)
      handlers.pan(to.x - from.x, to.y - from.y)
    }
    if (!other && start && distance(start, after) <= SLACK) return
    start = null
    fingers.set(event.pointerId, after)
    if (!other) handlers.pan(after.x - before.x, after.y - before.y)
  }

  const up = (event: PointerEvent) => {
    fingers.delete(event.pointerId)
    if (start) handlers.tap(start)
    start = null
  }

  const cancel = (event: PointerEvent) => {
    fingers.delete(event.pointerId)
    start = null
  }

  const wheel = (event: WheelEvent) => {
    event.preventDefault()
    handlers.zoom(Math.exp(-event.deltaY / 400), position(event))
  }

  element.addEventListener('pointerdown', down, { signal })
  element.addEventListener('pointermove', move, { signal })
  element.addEventListener('pointerup', up, { signal })
  element.addEventListener('pointercancel', cancel, { signal })
  element.addEventListener('wheel', wheel, { signal, passive: false })
  return () => stopping.abort()
}
