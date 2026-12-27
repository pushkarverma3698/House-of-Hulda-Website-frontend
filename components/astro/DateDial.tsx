'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { moonlessHours, nightsAhead, phaseName, type Night } from '@/lib/astro/moon'
import { formatSceneTime } from '@/lib/astro/sun'

const COUNT = 28
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(d)

/** The lit part of the disc, as seen from the northern hemisphere. */
function Moon({ phase }: { phase: number }) {
  const waning = phase > 0.5
  const p = waning ? 1 - phase : phase
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * 10
  return (
    <svg viewBox="-11 -11 22 22" className="h-6 w-6 md:h-8 md:w-8" aria-hidden="true">
      <circle r="10" fill="rgba(247,241,230,0.12)" />
      <path
        d={`M0,-10 A10,10 0 0 1 0,10 A${rx.toFixed(2)},10 0 0 ${p < 0.25 ? 0 : 1} 0,-10`}
        transform={waning ? 'scale(-1,1)' : undefined}
        fill="#f3e6cb"
      />
    </svg>
  )
}

/** The next four weeks of moon over the house, to pick a dark night from. */
export function DateDial() {
  // The visitor's clock is not the build's, so the calendar is drawn on arrival.
  const [nights, setNights] = useState<Night[] | null>(null)
  const [picked, setPicked] = useState(0)

  useEffect(() => {
    const all = nightsAhead(COUNT)
    setNights(all)
    setPicked(all.reduce((best, n, i) => (n.lit < all[best].lit ? i : best), 0))
  }, [])

  const night = nights?.[picked]
  const dark = useMemo(() => (night ? moonlessHours(night) : null), [night])

  return (
    <div className="grid gap-x-16 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:grid-rows-[auto_auto] md:content-center">
      <div data-line>
        <h2 className="display-3">
          Come when <em>the moon is away.</em>
        </h2>
        <p className="lede hidden md:block">
          The next four weeks of moon over Rumsu. The thinner it is, the more stars you get.
        </p>
      </div>

      <div data-line className="grid grid-cols-7 gap-y-1 md:row-span-2 md:gap-y-3">
        {(nights ?? Array.from<Night | null>({ length: COUNT }).fill(null)).map((n, i) => (
          <button
            key={n?.iso ?? i}
            type="button"
            disabled={!n}
            aria-pressed={i === picked}
            aria-label={n ? `${fmt(n.date, { day: 'numeric', month: 'long' })}, ${phaseName(n.phase)}` : undefined}
            onClick={() => setPicked(i)}
            className={`flex h-[52px] flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-300 md:h-[84px] md:gap-2 ${
              n && i === picked ? 'bg-amber-300/20 ring-1 ring-inset ring-amber-300/70' : 'hover:bg-cream/10'
            }`}
          >
            {n && <Moon phase={n.phase} />}
            <span className="whitespace-nowrap text-[12px] font-medium leading-none tabular-nums text-cream/80 md:text-[13px]">
              {n && fmt(n.date, i === 0 || n.date.getUTCDate() === 1 ? { day: 'numeric', month: 'short' } : { day: 'numeric' })}
            </span>
          </button>
        ))}
      </div>

      <div data-line className="flex min-h-[8.5rem] flex-col items-start md:min-h-[12rem]">
        {night && (
          <>
            <div key={night.iso} className="fade-swap" aria-live="polite">
              <h3 className="font-display text-[1.75rem] leading-tight tracking-[-0.015em] text-cream md:text-[2.1rem]">
                {fmt(night.date, { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
              <p className="mt-1 text-[15px] leading-relaxed text-cream/80">
                {phaseName(night.phase)}, {Math.round(night.lit * 100)}% lit.{' '}
                {dark
                  ? `Fully dark from ${formatSceneTime(dark.from)} to ${formatSceneTime(dark.to)}.`
                  : 'It stays up through the dark and lights the ridge.'}
              </p>
            </div>
            <Link href={`/book?date=${night.iso}`} scroll={false} className="btn btn-lamp mt-4 !min-h-12">
              Reserve this night
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
