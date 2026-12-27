'use client'

import Link from 'next/link'
import { memo } from 'react'
import { useStory } from '@/lib/film/story'

/**
 * The reserve a thumb can reach, for every beat between the first and the last,
 * which carry their own. Phones only: on a wide screen it is in the header.
 */
export const ReserveDock = memo(function ReserveDock() {
  const shown = useStory((s) => s.beat > 0 && s.beat < s.count - 1)
  const clock = useStory((s) => s.clock)

  return (
    <div
      className={`dock md:hidden fixed inset-x-0 bottom-0 z-40 px-[78px] pointer-events-none transition-[opacity,transform,visibility] duration-700 ease-exhale ${
        shown ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-8'
      }`}
      style={{ paddingBottom: 'calc(0.875rem + env(safe-area-inset-bottom))' }}
    >
      <Link
        href="/book"
        scroll={false}
        className="pointer-events-auto flex h-[50px] items-center justify-between rounded-full border border-cream/20 bg-[#0d1112]/85 pl-6 pr-5 text-[15px] font-semibold text-cream active:scale-[0.98] transition-transform duration-200"
      >
        <span>
          Reserve<span className="sr-only"> your stay</span>
        </span>
        <span className="text-[13px] text-amber-300 tabular-nums" aria-hidden="true">
          {clock}
        </span>
      </Link>
    </div>
  )
})
ReserveDock.displayName = 'ReserveDock'
