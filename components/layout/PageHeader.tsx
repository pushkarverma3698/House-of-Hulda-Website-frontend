'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { NAV_LINKS } from '@/lib/nav'
import { PhoneMenu } from './PhoneMenu'

export function PageHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-bark/10 bg-bone pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-[clamp(20px,5vw,56px)] py-2.5 md:py-3.5">
          <Link
            href="/"
            className="flex min-h-11 items-center whitespace-nowrap font-display text-[1.45rem] font-medium leading-none tracking-[-0.01em] text-bark md:text-[1.6rem]"
          >
            House of Hulda
          </Link>
          <nav aria-label="Main" className="flex items-center gap-2 text-[15px] md:gap-7">
            {NAV_LINKS.map((l) => {
              const here = pathname === l.href || pathname.startsWith(`${l.href}/`)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={here ? 'page' : undefined}
                  className={`hidden py-3 font-medium underline decoration-1 underline-offset-8 transition-colors duration-300 hover:text-bark hover:decoration-clay md:block ${
                    here ? 'text-bark decoration-clay' : 'text-deodar decoration-transparent'
                  }`}
                >
                  {l.label}
                </Link>
              )
            })}
            <Link
              href="/book"
              scroll={false}
              className="inline-flex min-h-11 items-center rounded-full bg-bark px-5 font-semibold text-parchment transition-colors duration-300 hover:bg-clay"
            >
              Reserve
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="-mr-2.5 flex h-11 w-11 flex-col items-center justify-center gap-[7px] md:hidden"
            >
              <span className="h-[1.5px] w-6 bg-bark" />
              <span className="h-[1.5px] w-6 bg-bark" />
            </button>
          </nav>
        </div>
      </header>
      <PhoneMenu paper open={open} onClose={() => setOpen(false)} />
    </>
  )
}
