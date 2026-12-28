'use client'

import { Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { BookStay } from '@/components/booking/BookStay'
import { CloseButton, Dialog } from '@/components/ui/Dialog'

/** Reserving from the film opens over it, so closing returns to the same frame. */
export default function BookOverlay() {
  const router = useRouter()

  return (
    <Dialog kind="full" label="Reserve your stay" onClosed={() => router.back()}>
      {(close) => (
        <div className="h-full overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-20 flex items-center justify-between bg-[#101416]/95 px-6 pb-3 pt-[calc(0.75rem_+_env(safe-area-inset-top))] md:px-10">
            <span className="font-display text-[1.375rem]">House of Hulda</span>
            <CloseButton onClick={close} />
          </div>
          <Suspense fallback={null}>
            <BookStay />
          </Suspense>
        </div>
      )}
    </Dialog>
  )
}
