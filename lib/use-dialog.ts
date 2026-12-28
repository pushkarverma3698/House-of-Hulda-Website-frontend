import { useEffect, useRef, type RefObject } from 'react'
import { lockScroll } from '@/lib/lock-scroll'

/**
 * What every overlay owes the visitor: focus goes in and stays in, Escape
 * closes it, the page behind stays where it was, and focus returns to what
 * opened it. The WhatsApp button listens for the two events and steps aside.
 */
export function useDialog(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const el = ref.current
    const opener = document.activeElement as HTMLElement | null
    const unlock = lockScroll()
    window.dispatchEvent(new CustomEvent('app-modal-open'))

    // Hidden elements can't take focus, so wait until the panel is showing.
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => el?.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true })),
    )
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab' || !el) return
      const items = [...el.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input')]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (!el.contains(at) || at === (e.shiftKey ? first : last)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      unlock()
      window.removeEventListener('keydown', onKey)
      window.dispatchEvent(new CustomEvent('app-modal-close'))
      opener?.focus({ preventScroll: true })
    }
  }, [open, ref])
}
