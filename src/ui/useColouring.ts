import { type RefObject, useEffect, useRef, useState } from 'react'
import { feel } from '../feel/feel.ts'
import { texts } from '../i18n/texts.ts'
import {
  type Colouring,
  colouredZones,
  fill,
  giveAway,
  isBegun,
  isFinished,
  potsOf,
  restartColouring,
  slipCount,
  zoneToFind,
} from '../rules/colouring.ts'
import { currentSettings } from '../settings/storage.ts'
import { type GameEvent, watchColouring } from '../telemetry/watchGame.ts'
import { ColouringStage } from '../view/ColouringStage.ts'

/** Keeps the chosen colour while its pot holds some, then takes the next one that does. */
const usable = (colouring: Colouring, chosen: number) => {
  const pots = potsOf(colouring)
  const next = [...pots.keys()].map((step) => (chosen + step) % pots.length).find((colour) => pots[colour]! > 0)
  return next ?? chosen
}

export const useColouring = (
  canvas: RefObject<HTMLCanvasElement | null>,
  start: Colouring,
  onChange: (colouring: Colouring) => void,
  onEvent: (event: GameEvent) => void,
) => {
  const [colouring, setColouring] = useState(start)
  const [chosen, setChosen] = useState(() => usable(start, 0))
  const [watch] = useState(() => watchColouring(start, onEvent))
  const [settled, setSettled] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const latest = useRef({ colouring, chosen })
  const stage = useRef<ColouringStage | null>(null)

  const choose = (colour: number) => {
    latest.current.chosen = colour
    setChosen(colour)
    stage.current?.choose(colour)
  }

  const keep = (next: Colouring) => {
    latest.current.colouring = next
    setColouring(next)
    onChange(next)
  }

  const spreadColour = (next: Colouring, zone: number, from: number) => {
    keep(next)
    watch.changed(next)
    setNotice(null)
    setSettled(false)
    feel.lift()
    stage.current?.fill(next, zone, from)
    const colour = usable(next, latest.current.chosen)
    if (colour !== latest.current.chosen) choose(colour)
  }

  const touch = (zone: number, cell: number) => {
    const { colouring: now, chosen: colour } = latest.current
    const result = fill(now, zone, colour)
    if (!result) return
    if (result.refusal === null) return spreadColour(result.colouring, zone, cell)
    if (result.colouring !== now) {
      keep(result.colouring)
      watch.changed(result.colouring)
    }
    setNotice(texts.refusals[result.refusal])
    feel.refuse()
    stage.current?.refuse(zone, colour)
  }

  useEffect(() => {
    const view = new ColouringStage(canvas.current!, latest.current.colouring, currentSettings().symbols)
    stage.current = view
    view.choose(latest.current.chosen)
    view.onLanded = feel.land
    view.onSettled = () => {
      setSettled(true)
      if (isFinished(latest.current.colouring)) feel.win()
    }
    view.onTouch = touch
    feel.prepare()
    return () => view.dispose()
  }, [])

  const giveZone = () => {
    const given = giveAway(latest.current.colouring)
    if (!given) return
    const { cells } = given.colouring.map.zones[given.zone]!
    spreadColour(given.colouring, given.zone, cells[0]!)
  }

  const showZone = () => {
    const zone = zoneToFind(latest.current.colouring, latest.current.chosen)
    if (zone !== null) stage.current?.hint(zone)
  }

  const { zones } = colouring.map
  const coloured = colouredZones(colouring)
  const colouredCells = zones.reduce((sum, { cells }, zone) => sum + (coloured[zone] ? cells.length : 0), 0)
  return {
    chosen,
    choose,
    pots: potsOf(colouring),
    slips: slipCount(colouring),
    colouredZones: coloured.filter(Boolean).length,
    allZones: zones.length,
    progress: colouredCells / colouring.picture.backings.length,
    begun: isBegun(colouring),
    playing: !isFinished(colouring),
    won: settled && isFinished(colouring),
    notice: notice ?? (colouring.filled.length === 0 ? texts.colouringHelp[colouring.variant] : null),
    hint: colouring.variant === 'guided' ? showZone : giveZone,
    restart: () => {
      const fresh = restartColouring(latest.current.colouring)
      watch.restarted()
      keep(fresh)
      setNotice(null)
      setSettled(true)
      stage.current?.show(fresh)
      choose(usable(fresh, 0))
    },
  }
}
