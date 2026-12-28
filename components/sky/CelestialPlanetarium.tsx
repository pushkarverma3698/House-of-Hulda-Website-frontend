'use client'

import { useState } from 'react'
import { EIGHTEEN_GODS, type CelestialGod } from '@/content/eighteen'

/** Where each star sits, in percent of the sky, and which ones it is joined to. */
const NODES = [
  { id: 1, x: 12, y: 10, to: [2, 4] },
  { id: 2, x: 32, y: 21, to: [3, 5] },
  { id: 3, x: 52, y: 7, to: [6] },
  { id: 4, x: 6, y: 40, to: [7] },
  { id: 5, x: 36, y: 48, to: [8, 9] },
  { id: 6, x: 71, y: 17, to: [10] },
  { id: 7, x: 19, y: 64, to: [8, 13] },
  { id: 8, x: 45, y: 72, to: [14] },
  { id: 9, x: 60, y: 54, to: [11] },
  { id: 10, x: 87, y: 28, to: [12] },
  { id: 11, x: 76, y: 65, to: [15] },
  { id: 12, x: 94, y: 48, to: [16] },
  { id: 13, x: 6, y: 86, to: [17] },
  { id: 14, x: 38, y: 92, to: [17, 18] },
  { id: 15, x: 68, y: 86, to: [16, 18] },
  { id: 16, x: 90, y: 78, to: [] },
  { id: 17, x: 22, y: 94, to: [] },
  { id: 18, x: 54, y: 95, to: [] },
]

export function CelestialPlanetarium({ onSelectGod }: { onSelectGod: (god: CelestialGod) => void }) {
  const [active, setActive] = useState<CelestialGod>(EIGHTEEN_GODS[0])

  return (
    <div className="grid gap-x-16 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:grid-rows-[auto_auto] md:content-center">
      <div data-line>
        <h2 className="display-3">
          Eighteen gods <em>above the ridge.</em>
        </h2>
        <p className="lede hidden md:block">
          On clear nights, the gods of the valley share the sky with you. Touch a star to meet one.
        </p>
      </div>

      {/* The sky itself is the film's. This only draws the gods on it. */}
      <div
        data-line
        className="relative mx-2 h-[clamp(170px,calc(var(--screen)*0.29),340px)] md:row-span-2 md:mx-0 md:h-[min(calc(var(--screen)*0.62),560px)]"
      >
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          {NODES.flatMap((n) =>
            n.to.map((id) => {
              const m = NODES[id - 1]
              const on = active.id === n.id || active.id === id
              return (
                <line
                  key={`${n.id}-${id}`}
                  x1={`${n.x}%`}
                  y1={`${n.y}%`}
                  x2={`${m.x}%`}
                  y2={`${m.y}%`}
                  stroke={on ? 'rgba(236,198,140,0.75)' : 'rgba(247,241,230,0.2)'}
                  strokeWidth={1}
                  className="transition-[stroke] duration-500"
                />
              )
            })
          )}
        </svg>
        {NODES.map((n) => {
          const god = EIGHTEEN_GODS.find((g) => g.id === n.id)
          if (!god) return null
          const on = active.id === god.id
          return (
            <button
              key={god.id}
              type="button"
              aria-label={god.deity}
              aria-pressed={on}
              onClick={() => setActive(god)}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
            >
              <span
                className={`rounded-full transition-all duration-500 ease-exhale ${
                  on
                    ? 'h-3 w-3 bg-amber-200 shadow-[0_0_0_7px_rgba(236,198,140,0.18),0_0_22px_4px_rgba(236,198,140,0.45)]'
                    : 'h-[7px] w-[7px] bg-cream/85 shadow-[0_0_8px_1px_rgba(247,241,230,0.35)] group-hover:scale-150 group-hover:bg-amber-200'
                }`}
              />
            </button>
          )
        })}
      </div>

      <div data-line className="md:max-w-sm">
        <div key={active.id} className="fade-swap" aria-live="polite">
          <h3 className="font-display text-[1.75rem] leading-tight tracking-[-0.015em] text-cream md:text-[2.1rem]">
            {active.deity}
          </h3>
          <p className="mt-0.5 text-[15px] text-amber-300">{active.deityRole}</p>
          <p className="mt-2 line-clamp-2 min-h-[2lh] text-[15px] leading-relaxed text-cream/80 md:line-clamp-3 md:min-h-[3lh]">
            {active.lore}
          </p>
        </div>
        <button type="button" onClick={() => onSelectGod(active)} className="btn-text mt-1 md:mt-3">
          Read the story
        </button>
      </div>
    </div>
  )
}
