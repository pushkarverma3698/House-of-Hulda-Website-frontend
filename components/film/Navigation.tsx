'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useDialog } from '@/lib/use-dialog'

const LINKS = [
  { href: '/stay', label: 'Stay' },
  { href: '/the-house', label: 'The House' },
  { href: '/cafe', label: 'Café' },
  { href: '/naggar', label: 'Naggar' },
  { href: '/blog', label: 'Stories' },
]

export function Navigation() {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useDialog(menuRef, open, () => setOpen(false))
  useEffect(() => {
    const menu = menuRef.current
    if (!open || !menu) return
    // The film must not scroll away underneath.
    const hold = (e: Event) => e.preventDefault()
    menu.addEventListener('wheel', hold, { passive: false })
    menu.addEventListener('touchmove', hold, { passive: false })
    return () => {
      menu.removeEventListener('wheel', hold)
      menu.removeEventListener('touchmove', hold)
    }
  }, [open])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 pt-4 pointer-events-none md:px-[clamp(3rem,6.5vw,7rem)] md:pt-7">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-[#0a0f12]/70 via-[#0a0f12]/30 to-transparent motion-reduce:from-[#0a0f12] motion-reduce:from-40% motion-reduce:via-[#0a0f12]/80 motion-reduce:via-60% md:h-36"
        />
        <Link
          href="/"
          className="pointer-events-auto flex min-h-11 items-center whitespace-nowrap font-display text-[1.45rem] leading-none tracking-[-0.01em] text-cream transition-colors hover:text-amber-200 md:text-[1.7rem]"
        >
          House of Hulda
        </Link>

        <nav aria-label="Main" className="pointer-events-auto hidden items-center gap-6 whitespace-nowrap md:flex lg:gap-10">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="py-3 text-[15px] font-medium text-cream/85 underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 hover:text-cream hover:decoration-amber-300"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/book" scroll={false} className="btn btn-line !min-h-11 !px-6">
            Reserve
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="pointer-events-auto -mr-2.5 flex h-11 w-11 flex-col items-center justify-center gap-[7px] md:hidden"
        >
          <span className="h-[1.5px] w-6 bg-cream" />
          <span className="h-[1.5px] w-6 bg-cream" />
        </button>
      </header>

      <div
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed inset-0 z-[70] flex flex-col bg-[#0a0f12]/95 px-6 pb-[calc(1.75rem_+_env(safe-area-inset-bottom))] pt-4 transition-[opacity,visibility] duration-500 ease-exhale md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="flex min-h-11 items-center font-display text-[1.45rem] leading-none tracking-[-0.01em] text-cream">
            House of Hulda
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            data-close
            aria-label="Close menu"
            className="relative -mr-2.5 h-11 w-11"
          >
            <span className="absolute left-2.5 top-1/2 h-[1.5px] w-6 rotate-45 bg-cream" />
            <span className="absolute left-2.5 top-1/2 h-[1.5px] w-6 -rotate-45 bg-cream" />
          </button>
        </div>
        <nav aria-label="Menu" className="my-auto flex flex-col">
          {LINKS.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }}
              className={`py-[min(0.55rem,1.2dvh)] font-display text-[min(3.1rem,8.5dvh)] leading-none tracking-[-0.025em] text-cream transition-[opacity,transform] duration-700 ease-exhale active:text-amber-200 ${
                open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/book" scroll={false} onClick={() => setOpen(false)} className="btn btn-lamp w-full">
          Reserve your stay
        </Link>
      </div>
    </>
  )
}
