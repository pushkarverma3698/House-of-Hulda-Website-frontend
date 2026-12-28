const KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

/** Is there a box between here and the page that scrolls this way itself? */
function takes(from: EventTarget | null, across: boolean) {
  for (let el = from instanceof Element ? from : null; el && el !== document.body; el = el.parentElement) {
    const room = across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
    if (room < 2) continue
    const css = getComputedStyle(el)
    if (/auto|scroll/.test(across ? css.overflowX : css.overflowY)) return true
  }
  return false
}

/**
 * Holds the page still while something is open over it.
 *
 * `overflow: hidden` on the page is not reliable on iOS, and fixing the body
 * loses the scroll position the film is drawn from. So the page is left alone,
 * and a move is stopped unless something inside the overlay can use it.
 */
export function lockScroll() {
  let x = 0
  let y = 0
  const start = (e: TouchEvent) => {
    x = e.touches[0].clientX
    y = e.touches[0].clientY
  }
  const move = (e: TouchEvent) => {
    if (e.touches.length > 1 || !e.cancelable) return
    const t = e.touches[0]
    if (!takes(e.target, Math.abs(t.clientX - x) > Math.abs(t.clientY - y))) e.preventDefault()
  }
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey && !takes(e.target, Math.abs(e.deltaX) > Math.abs(e.deltaY))) e.preventDefault()
  }
  const key = (e: KeyboardEvent) => {
    if (!KEYS.has(e.key) || e.defaultPrevented) return
    if (e.target instanceof Element && e.target.closest('input, select, textarea, a, button')) {
      if (e.key === ' ' || e.target.closest('input, select, textarea')) return
    }
    if (!takes(e.target, false)) e.preventDefault()
  }
  document.addEventListener('touchstart', start, { passive: true })
  document.addEventListener('touchmove', move, { passive: false })
  document.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('keydown', key)
  return () => {
    document.removeEventListener('touchstart', start)
    document.removeEventListener('touchmove', move)
    document.removeEventListener('wheel', wheel)
    window.removeEventListener('keydown', key)
  }
}
