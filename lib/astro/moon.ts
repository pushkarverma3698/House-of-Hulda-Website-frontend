import * as SunCalc from 'suncalc'
import { LAT, LNG, IST_OFFSET_MS } from './sun'

const DAY = 24 * 60 * 60 * 1000
const STEP = 10 * 60 * 1000

export interface Night {
  /** The evening's date at the house, YYYY-MM-DD. */
  iso: string
  date: Date
  /** 0 new, 0.5 full, 1 new again. */
  phase: number
  /** How much of the disc is lit, 0 to 1. */
  lit: number
}

/** The next nights at the house, tonight first. */
export function nightsAhead(count: number, now = new Date()): Night[] {
  const today = Math.floor((now.getTime() + IST_OFFSET_MS) / DAY) * DAY
  return Array.from({ length: count }, (_, i) => {
    const day = today + i * DAY
    // The disc as it is at midnight that night.
    const midnight = new Date(day + DAY - IST_OFFSET_MS)
    const moon = SunCalc.getMoonIllumination(midnight)
    return { iso: new Date(day).toISOString().slice(0, 10), date: new Date(day), phase: moon.phase, lit: moon.fraction }
  })
}

/** The longest stretch of full darkness with the moon down, or null. */
export function moonlessHours(night: Night): { from: Date; to: Date } | null {
  const noon = night.date.getTime() + DAY / 2 - IST_OFFSET_MS
  const dusk = SunCalc.getTimes(new Date(noon), LAT, LNG).night
  const dawn = SunCalc.getTimes(new Date(noon + DAY), LAT, LNG).nightEnd
  if (!dusk || !dawn) return null
  let best: { from: Date; to: Date } | null = null
  let from: number | null = null
  for (let t = dusk.getTime(); t <= dawn.getTime(); t += STEP) {
    const down = SunCalc.getMoonPosition(new Date(t), LAT, LNG).altitude < 0
    if (down && from === null) from = t
    if (from !== null && (!down || t + STEP > dawn.getTime())) {
      if (!best || t - from > best.to.getTime() - best.from.getTime()) best = { from: new Date(from), to: new Date(t) }
      from = null
    }
  }
  return best && best.to.getTime() - best.from.getTime() >= 60 * 60 * 1000 ? best : null
}

export function phaseName(phase: number): string {
  const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent']
  return names[Math.round(phase * 8) % 8]
}
