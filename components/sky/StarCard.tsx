'use client'

import type { CelestialGod } from '@/content/eighteen'
import { CloseButton, Dialog } from '@/components/ui/Dialog'

export function StarCard({ star, onClose }: { star: CelestialGod; onClose: () => void }) {
  const facts = [
    ['In the sky', star.name],
    ['Catalogued as', star.designation],
    ['Constellation', star.constellation],
    ['Distance', star.distanceLightYears.replace(/\bly\b/, 'light years')],
    ['Magnitude', star.magnitude.toFixed(1)],
  ]

  return (
    <Dialog label={star.deity} kind="sheet" onClosed={onClose}>
      {(close) => (
        <div className="sheet-body px-6 pb-[calc(2rem_+_env(safe-area-inset-bottom))] pt-6 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow !mb-0 min-h-11">
              {star.id} of 18
            </p>
            <CloseButton onClick={close} />
          </div>
          <h2 className="display-3 mt-3 md:mt-10">{star.deity}</h2>
          <p className="mt-2 text-[15px] font-medium text-amber-300">{star.deityRole}</p>
          <p className="mt-6 font-display text-[1.5rem] leading-[1.28] text-cream">{star.lore}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-cream/80">{star.observationNote}</p>
          <dl className="mt-8 border-t border-cream/15 text-[15px]">
            {facts.map(([term, value]) => (
              <div key={term} className="flex items-baseline justify-between gap-6 border-b border-cream/15 py-3">
                <dt className="text-cream/65">{term}</dt>
                <dd className="text-right font-medium text-cream">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Dialog>
  )
}
