'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { CloseButton, Dialog } from '@/components/ui/Dialog'

const ROOMS = [
  { src: '/images/himachali_culinary_hearth.jpg', at: '50% 50%', title: 'Dinner by the fire', text: 'Slow-cooked, and shared at one table.' },
  { src: '/images/cafe-attic.jpg', at: '62% 50%', title: 'The attic café', text: 'Floor seating, books and a kettle under the roof beams.' },
  { src: '/images/room-morning.jpg', at: '58% 50%', title: 'A room in the morning', text: 'Mud-plastered walls, deodar beams and the ridge in the window.' },
  { src: '/images/room-rustic.jpg', at: '42% 50%', title: 'Low beds, thick quilts', text: 'Hand-plastered walls that keep the warmth in.' },
  { src: '/images/table-himachali.jpg', at: '50% 50%', title: 'A Himachali plate', text: 'Siddu, dal and whatever the garden gave that day.' },
]

/** One picture to a screen, moved by the browser's own swipe. */
export function HouseGallery({ onClose }: { onClose: () => void }) {
  const rail = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)

  const go = (to: number) => {
    const el = rail.current
    if (!el) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: to * el.clientWidth, behavior: calm ? 'auto' : 'smooth' })
  }
  const step = useRef((_by: number) => {})
  step.current = (by) => go(Math.min(ROOMS.length - 1, Math.max(0, at + by)))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step.current(1)
      if (e.key === 'ArrowLeft') step.current(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Dialog label="Inside the house" kind="full" onClosed={onClose}>
      {(close) => (
        <>
          <div
            ref={rail}
            onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none]"
          >
            {ROOMS.map((room, i) => (
              <figure key={room.src} className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden">
                <Image
                  src={room.src}
                  alt=""
                  fill
                  sizes="100vw"
                  loading={i < 2 ? 'eager' : 'lazy'}
                  className="object-cover"
                  style={{ objectPosition: room.at }}
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070a0c]/95 via-[#070a0c]/70 to-transparent px-6 pb-[calc(6.5rem_+_env(safe-area-inset-bottom))] pt-32 md:px-[clamp(3rem,6.5vw,7rem)] md:pb-16">
                  <h2 className="display-3">{room.title}</h2>
                  <p className="lede !mt-3">{room.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-[#070a0c]/70 to-transparent px-6 pb-10 pt-[calc(1rem_+_env(safe-area-inset-top))] md:px-[clamp(3rem,6.5vw,7rem)] md:pt-7">
            <p className="text-[15px] font-medium text-cream">Inside the house</p>
            <CloseButton onClick={close} className="pointer-events-auto" />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-6 pb-[calc(1.5rem_+_env(safe-area-inset-bottom))] md:px-[clamp(3rem,6.5vw,7rem)] md:pb-16">
            <p className="text-[15px] tabular-nums text-cream/85 md:sr-only" aria-live="polite">
              {at + 1} of {ROOMS.length}
            </p>
            <div className="pointer-events-auto ml-auto flex gap-3">
              {([-1, 1] as const).map((by) => (
                <button
                  key={by}
                  type="button"
                  aria-label={by < 0 ? 'Previous picture' : 'Next picture'}
                  disabled={by < 0 ? at === 0 : at === ROOMS.length - 1}
                  onClick={() => step.current(by)}
                  className="grid h-12 w-12 place-items-center rounded-full border border-cream/30 bg-[#0d1112]/60 text-cream transition-[opacity,border-color] duration-300 hover:border-cream/70 disabled:opacity-35"
                >
                  <svg viewBox="0 0 16 16" className={`h-4 w-4 ${by < 0 ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </Dialog>
  )
}
