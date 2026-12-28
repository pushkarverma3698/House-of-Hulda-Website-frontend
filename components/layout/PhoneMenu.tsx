'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef } from 'react'
import { NAV_LINKS } from '@/lib/nav'
import { useDialog } from '@/lib/use-dialog'

/** The full-screen menu on phones, the same one over the film and the pages. */
export function PhoneMenu({ open, onClose, paper = false }: { open: boolean; onClose: () => void; paper?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  useDialog(ref, open, onClose)

  return (
    <div
      ref={ref}
      role="dialog"
      data-lenis-prevent
      aria-modal="true"
      aria-label="Menu"
      className={`fixed inset-0 z-[70] flex flex-col px-6 pb-[calc(1.75rem_+_env(safe-area-inset-bottom))] pt-[calc(1rem_+_env(safe-area-inset-top))] transition-[opacity,visibility] duration-500 ease-exhale md:hidden ${
        paper ? 'bg-bone text-bark' : 'bg-[#0a0f12] text-cream'
      } ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}
    >
      <div className="flex items-center justify-between">
        <Link
          href="/"
          onClick={onClose}
          className="flex min-h-11 items-center font-display text-[1.45rem] leading-none tracking-[-0.01em]"
        >
          House of Hulda
        </Link>
        <button type="button" onClick={onClose} data-close aria-label="Close menu" className="relative -mr-2.5 h-11 w-11">
          <span className="absolute left-2.5 top-1/2 h-[1.5px] w-6 rotate-45 bg-current" />
          <span className="absolute left-2.5 top-1/2 h-[1.5px] w-6 -rotate-45 bg-current" />
        </button>
      </div>
      <nav aria-label="Menu" className="my-auto flex flex-col">
        {NAV_LINKS.map((l, i) => {
          const here = pathname === l.href || pathname.startsWith(`${l.href}/`)
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={onClose}
              aria-current={here ? 'page' : undefined}
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }}
              className={`py-[min(0.55rem,1.2dvh)] font-display text-[min(3.1rem,8.5dvh)] leading-none tracking-[-0.025em] transition-[opacity,transform] duration-700 ease-exhale ${
                paper ? 'active:text-clay' : 'active:text-amber-200'
              } ${here ? (paper ? 'text-clay' : 'text-amber-200') : ''} ${
                open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {l.label}
            </Link>
          )
        })}
      </nav>
      <Link
        href="/book"
        scroll={false}
        onClick={onClose}
        className={
          paper
            ? 'flex min-h-[3.25rem] w-full items-center justify-center rounded-full bg-bark text-base font-semibold text-parchment'
            : 'btn btn-lamp w-full'
        }
      >
        Reserve your stay
      </Link>
    </div>
  )
}
