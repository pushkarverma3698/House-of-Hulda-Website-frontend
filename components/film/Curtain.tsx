'use client'

import { useEffect, useRef, useState } from 'react'
import { useCurtain } from '@/lib/film/curtain'

/** Long enough for the name to be read, short enough not to be a wait. */
const MIN_MS = 1300
/** On a bad connection, open on the still first frame rather than hold the
 *  visitor at the door. The film arrives underneath. */
const MAX_MS = 5000
const PART_MS = 1500

/**
 * The curtain. It parts by itself.
 *
 * It used to wait for all 240 frames and then for a tap: 19.7 s on a mid-range
 * phone at 10 Mbps before anyone saw the house. It now waits for the opening
 * run and a sparse pass over the whole film, which is under 2 MB.
 *
 * globals.css also lifts it on a timer, so a script failure cannot leave the
 * site behind a black screen.
 */
export function Curtain() {
  const [phase, setPhase] = useState<'closed' | 'parting' | 'gone'>(() =>
    useCurtain.getState().open ? 'gone' : 'closed'
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (useCurtain.getState().open) {
      document.documentElement.classList.add('curtain-open')
      setPhase('gone')
      return
    }
    // Measured from navigation, not from hydration: on a slow phone the name
    // has already been on screen for seconds by the time this runs.
    const timers: ReturnType<typeof setTimeout>[] = []
    let done = false
    const part = () => {
      if (done) return
      done = true
      document.documentElement.classList.add('curtain-open')
      useCurtain.setState({ open: true })
      setPhase('parting')
      timers.push(setTimeout(() => setPhase('gone'), PART_MS))
    }
    const sync = () => {
      const { progress, ready } = useCurtain.getState()
      if (lineRef.current) lineRef.current.style.transform = `scaleX(${ready ? 1 : progress * 0.96})`
      if (ready) timers.push(setTimeout(part, Math.max(250, MIN_MS - performance.now())))
    }
    const unsub = useCurtain.subscribe(sync)
    sync()
    timers.push(setTimeout(part, Math.max(1500, MAX_MS - performance.now())))

    // Nothing behind the curtain should move until it opens.
    const root = rootRef.current
    const hold = (e: Event) => {
      e.preventDefault()
      e.stopPropagation()
    }
    root?.addEventListener('wheel', hold, { passive: false })
    root?.addEventListener('touchmove', hold, { passive: false })
    return () => {
      unsub()
      timers.forEach(clearTimeout)
      root?.removeEventListener('wheel', hold)
      root?.removeEventListener('touchmove', hold)
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <div
      ref={rootRef}
      className={`curtain ${phase === 'parting' ? 'is-parting' : ''}`}
      role="status"
      aria-label="House of Hulda is loading"
    >
      <div className="curtain-panel curtain-top" />
      <div className="curtain-panel curtain-bottom" />
      <div className="curtain-name">
        <p className="font-display italic font-light text-[2.6rem] sm:text-6xl md:text-7xl text-cream tracking-tight leading-none">
          House of Hulda
        </p>
        <div className="mt-7 h-px w-40 md:w-56 mx-auto bg-cream/10 overflow-hidden">
          <div
            ref={lineRef}
            className="h-full w-full bg-amber origin-left transition-transform duration-500 ease-out"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        <p className="mt-7 font-serif italic text-base md:text-lg text-cream/60">
          Somewhere above the noise, a light is on.
        </p>
      </div>
    </div>
  )
}
