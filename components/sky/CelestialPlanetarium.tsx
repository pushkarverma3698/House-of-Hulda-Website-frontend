'use client'

import React, { useState, useRef } from 'react'
import { EIGHTEEN_GODS, CelestialGod } from '@/content/eighteen'

interface CelestialPlanetariumProps {
  onSelectGod: (god: CelestialGod) => void
}

// Projected celestial coordinates across an interactive 2D panoramic dome
const CONSTELLATION_NODES = [
  { id: 1, x: 22, y: 28, neighbors: [2, 4] },
  { id: 2, x: 38, y: 35, neighbors: [1, 3, 5] },
  { id: 3, x: 55, y: 24, neighbors: [2, 6] },
  { id: 4, x: 18, y: 52, neighbors: [1, 7] },
  { id: 5, x: 42, y: 58, neighbors: [2, 8, 9] },
  { id: 6, x: 70, y: 32, neighbors: [3, 10] },
  { id: 7, x: 28, y: 72, neighbors: [4, 8, 13] },
  { id: 8, x: 48, y: 76, neighbors: [5, 7, 14] },
  { id: 9, x: 62, y: 64, neighbors: [5, 11] },
  { id: 10, x: 82, y: 40, neighbors: [6, 12] },
  { id: 11, x: 74, y: 70, neighbors: [9, 15] },
  { id: 12, x: 88, y: 55, neighbors: [10, 16] },
  { id: 13, x: 20, y: 84, neighbors: [7, 17] },
  { id: 14, x: 40, y: 86, neighbors: [8, 17, 18] },
  { id: 15, x: 66, y: 82, neighbors: [11, 18] },
  { id: 16, x: 84, y: 74, neighbors: [12, 15] },
  { id: 17, x: 32, y: 92, neighbors: [13, 14] },
  { id: 18, x: 54, y: 90, neighbors: [14, 15] },
]

export function CelestialPlanetarium({ onSelectGod }: CelestialPlanetariumProps) {
  const [activeGod, setActiveGod] = useState<CelestialGod | null>(EIGHTEEN_GODS[0])
  const skyRef = useRef<HTMLDivElement>(null)
  const pan = useRef({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  // Written straight to the element. Going through React state re-rendered
  // eighteen deities and their lines on every move of a finger.
  const moveSky = (x: number, y: number) => {
    pan.current = { x: Math.max(-90, Math.min(90, x)), y: Math.max(-60, Math.min(60, y)) }
    if (skyRef.current) {
      skyRef.current.style.transform = `translate3d(${pan.current.x}px, ${pan.current.y}px, 0)`
    }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, panX: pan.current.x, panY: pan.current.y }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (d) {
      moveSky(d.panX + (e.clientX - d.x) * 0.7, d.panY + (e.clientY - d.y) * 0.7)
    } else if (e.pointerType === 'mouse') {
      const r = e.currentTarget.getBoundingClientRect()
      moveSky(((e.clientX - r.left) / r.width - 0.5) * -40, ((e.clientY - r.top) / r.height - 0.5) * -30)
    }
  }
  const endDrag = () => {
    drag.current = null
  }

  return (
    // The sky itself is the film's. This only draws the gods on it.
    // pan-y: a vertical swipe always belongs to the page.
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      className="relative w-full h-[calc(100dvh-8rem)] min-h-[500px] max-h-[760px] select-none touch-pan-y cursor-grab active:cursor-grabbing"
    >
      <div
        ref={skyRef}
        className="absolute inset-x-[-16px] top-[24px] bottom-[170px] md:inset-[-60px] transition-transform duration-500 ease-out"
      >
        {/* Constellation Vector Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
          {CONSTELLATION_NODES.map((node) =>
            node.neighbors.map((targetId) => {
              const target = CONSTELLATION_NODES.find((n) => n.id === targetId)
              if (!target || node.id > target.id) return null
              const isConnectedToActive =
                activeGod?.id === node.id || activeGod?.id === target.id
              return (
                <line
                  key={`${node.id}-${target.id}`}
                  x1={`${node.x}%`}
                  y1={`${node.y}%`}
                  x2={`${target.x}%`}
                  y2={`${target.y}%`}
                  stroke={isConnectedToActive ? 'rgba(245,158,11,0.7)' : 'rgba(255,255,255,0.12)'}
                  strokeWidth={isConnectedToActive ? '1.5' : '0.8'}
                  strokeDasharray={isConnectedToActive ? 'none' : '3 3'}
                  className="transition-all duration-500"
                />
              )
            })
          )}
        </svg>

        {/* 18 Interactive Celestial Deities */}
        {CONSTELLATION_NODES.map((node) => {
          const god = EIGHTEEN_GODS.find((g) => g.id === node.id)
          if (!god) return null
          const isSelected = activeGod?.id === god.id

          return (
            <button
              key={god.id}
              type="button"
              aria-label={god.deity}
              aria-pressed={isSelected}
              onClick={() => setActiveGod(god)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className="absolute p-3 -translate-x-1/2 -translate-y-1/2 cursor-pointer group pointer-events-auto z-20"
            >
              {/* Outer Pulsing Star Corona */}
              <div 
                className={`absolute inset-0 rounded-full transition-all duration-500 ${
                  isSelected 
                    ? 'bg-amber-400/25 scale-150 shadow-[0_0_24px_rgba(245,158,11,0.8)]' 
                    : 'bg-transparent group-hover:bg-white/15 group-hover:scale-125'
                }`} 
              />

              {/* Core Star Node */}
              <div 
                className={`relative w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isSelected
                    ? 'bg-amber-300 shadow-[0_0_15px_#f59e0b] scale-125'
                    : 'bg-white/80 group-hover:bg-amber-200 group-hover:scale-110 shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>

              {/* Floating Star Label */}
              <div className={`absolute left-9 top-1/2 text-left -translate-y-1/2 whitespace-nowrap transition-all duration-300 pointer-events-none ${
                isSelected 
                  ? 'opacity-100 translate-x-0' 
                  : 'opacity-0 md:opacity-40 group-hover:opacity-90 translate-x-[-4px] group-hover:translate-x-0'
              }`}>
                <span className={`hud-mono text-[9px] uppercase tracking-wider block ${isSelected ? 'text-amber-300 font-bold' : 'text-cream/70'}`}>
                  {god.deity}
                </span>
                <span className="text-[8px] text-cream/40 font-mono">
                  {god.constellation}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* 4. Editorial Poetic Header (Human over Instrument) */}
      <div className="absolute top-0 left-2 md:left-0 z-30 max-w-lg pointer-events-none">
        <p className="hud-mono text-[10px] md:text-xs text-amber-400/90 tracking-[0.25em] uppercase flex items-center gap-2 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-rec" />
          Celestial Observation · 2,180m Elevation
        </p>
        <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-normal text-cream leading-[1.08] tracking-tight drop-shadow-md">
          18 GODS{' '}
          <span className="italic font-serif md:block text-amber-200/90 font-light">Above The Ridge</span>
        </h2>
        <p className="text-cream/80 text-xs sm:text-sm font-body mt-2.5 leading-relaxed max-w-sm drop-shadow">
          On clear nights, the gods of the valley share the sky with you.
        </p>
      </div>

      {/* 5. Interaction Hint Bar */}
      <div className="hidden md:block absolute top-0 right-0 z-30 pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-black/40 border border-white/10 flex items-center gap-2 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="hud-mono text-[9px] md:text-[10px] text-cream/70 uppercase tracking-widest">
            Move cursor / Drag sky
          </span>
        </div>
      </div>

      {/* 6. The Floating Jewel Card (When a Deity is Active) */}
      {activeGod && (
        <div className="absolute bottom-0 right-0 z-30 w-full sm:w-[320px] pointer-events-auto">
          <div className="p-4 md:p-5 rounded-2xl bg-[#070c15]/85 border border-amber-400/30 shadow-[0_15px_40px_rgba(0,0,0,0.8)] transition-all duration-300 animate-in fade-in slide-in-from-bottom-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
              <span className="hud-mono text-[9.5px] text-amber-400 uppercase tracking-wider font-semibold">
                #{activeGod.id.toString().padStart(2, '0')} · {activeGod.designation}
              </span>
              <span className="hud-mono text-[9px] text-cream/50 uppercase">
                {activeGod.constellation}
              </span>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-medium text-cream tracking-tight">
              {activeGod.deity}
            </h3>

            <p className="text-amber-200/80 font-serif italic text-xs mt-0.5">
              {activeGod.deityRole}
            </p>

            <div className="hidden md:grid mt-3.5 grid-cols-2 gap-2 bg-white/[0.04] p-2.5 rounded-xl border border-white/5">
              <div>
                <span className="hud-mono text-[8px] uppercase tracking-wider text-cream/40 block">Viewing Hour</span>
                <span className="font-mono text-xs text-amber-300 font-semibold">{activeGod.riseTimeLocal}</span>
              </div>
              <div>
                <span className="hud-mono text-[8px] uppercase tracking-wider text-cream/40 block">Apparent Mag</span>
                <span className="font-mono text-xs text-cream/90 font-semibold">{activeGod.magnitude}</span>
              </div>
            </div>

            <p className="text-cream/75 text-xs font-body mt-2 md:mt-3 line-clamp-1 md:line-clamp-2 leading-relaxed">
              {activeGod.lore}
            </p>

            <button
              onClick={() => onSelectGod(activeGod)}
              className="mt-3 md:mt-4 w-full py-3 md:py-2.5 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-400 text-amber-300 hover:text-black hud-mono text-[10px] uppercase font-bold tracking-widest border border-amber-400/40 hover:border-amber-400 transition-all duration-300 flex items-center justify-center gap-2 group"
            >
              <span>Folklore & Alignment</span>
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
