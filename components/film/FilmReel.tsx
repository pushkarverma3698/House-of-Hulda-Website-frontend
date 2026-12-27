'use client'

import { useEffect, useRef, memo } from 'react'
import { useNight } from '@/lib/store/night'

/**
 * FilmReel — a 1px amber line at the very top of the viewport.
 * Advances from left → right as t goes 0 → 1.
 * Zero React setState. Transform only, so it never costs a layout.
 */
export const FilmReel = memo(function FilmReel() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let animId: number

    const update = () => {
      const { t } = useNight.getState()
      const p = Math.max(0, Math.min(1, t))

      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }

    const unsub = useNight.subscribe(() => {
      cancelAnimationFrame(animId)
      animId = requestAnimationFrame(update)
    })

    update()

    return () => {
      unsub()
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none"
      aria-hidden="true"
    >
      {/* Track */}
      <div className="absolute inset-0 bg-cream/10" />
      {/* Fill — amber */}
      <div
        ref={barRef}
        className="absolute inset-0 origin-left bg-amber-300/90"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
})
FilmReel.displayName = 'FilmReel'
