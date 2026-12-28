'use client'

import Link from 'next/link'
import { useState } from 'react'
import { NAV_LINKS } from '@/lib/nav'
import { PhoneMenu } from '@/components/layout/PhoneMenu'

export function Navigation() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 pt-[calc(1rem_+_env(safe-area-inset-top))] pointer-events-none md:px-[clamp(3rem,6.5vw,7rem)] md:pt-7">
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
          {NAV_LINKS.map((l) => (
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

      <PhoneMenu open={open} onClose={() => setOpen(false)} />
    </>
  )
}
