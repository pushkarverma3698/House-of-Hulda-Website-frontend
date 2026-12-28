'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDialog } from '@/lib/use-dialog'

const LEAVE_MS = 420

/**
 * An overlay on the body. Nothing done in it moves the film: see useDialog.
 * `sheet` rises from the bottom on a phone and slides in from the side on a
 * wide screen. `full` covers the picture. Mount it to open it. It plays its
 * way out, then calls onClosed.
 */
export function Dialog({
  label,
  kind,
  onClosed,
  children,
}: {
  label: string
  kind: 'sheet' | 'full'
  onClosed: () => void
  children: (close: () => void) => ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  const leaving = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    return () => {
      cancelAnimationFrame(frame)
      if (leaving.current) clearTimeout(leaving.current)
    }
  }, [])

  const close = useCallback(() => {
    if (leaving.current) return
    setShown(false)
    leaving.current = setTimeout(onClosed, LEAVE_MS)
  }, [onClosed])

  useDialog(ref, true, close)

  return createPortal(
    <div className="dialog" data-kind={kind} data-shown={shown || undefined} data-lenis-prevent>
      <div className="dialog-back" onClick={close} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className="dialog-panel">
        {children(close)}
      </div>
    </div>,
    document.body,
  )
}

export function CloseButton({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      data-close
      onClick={onClick}
      aria-label="Close"
      className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-cream/25 bg-[#0d1112]/70 text-cream transition-colors duration-300 hover:border-cream/60 ${className}`}
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="m3 3 10 10M13 3 3 13" />
      </svg>
    </button>
  )
}
