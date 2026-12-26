import type { Layout } from './layout.ts'
import { paintBelt, paintCard, paintLoad } from './paint.ts'
import type { Track } from './track.ts'

interface Load {
  load: number
  capacity: number
  tense: boolean
}

/** What stays still around the gems, painted again only when the load of the belt changes. */
export class SceneryLayer {
  readonly canvas = document.createElement('canvas')
  private readonly context = this.canvas.getContext('2d')!
  private painted = ''

  constructor() {
    document.fonts.addEventListener('loadingdone', this.forget)
  }

  dispose() {
    document.fonts.removeEventListener('loadingdone', this.forget)
  }

  resize({ width, height }: { width: number; height: number }, density: number) {
    this.canvas.width = Math.max(1, width)
    this.canvas.height = Math.max(1, height)
    this.context.setTransform(density, 0, 0, density, 0, 0)
    this.forget()
  }

  refresh({ window, belt, band }: Layout, track: Track, { load, capacity, tense }: Load) {
    const wanted = `${load} / ${capacity}`
    if (wanted === this.painted) return
    this.painted = wanted
    const { context, canvas } = this
    context.clearRect(0, 0, canvas.width, canvas.height)
    paintCard(context, window)
    paintBelt(context, track, tense)
    paintLoad(context, belt, band, load, capacity, tense)
  }

  private forget = () => {
    this.painted = ''
  }
}
