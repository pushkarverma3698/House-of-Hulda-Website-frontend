import { create } from 'zustand'

/**
 * The words, on the film's clock.
 *
 * The film pushes forward, so the copy does too: a line arrives from a little
 * way off, holds, and passes the camera. Nothing here follows the page. The
 * stage is pinned for the whole story and FilmStage hands over the same
 * smoothed position it draws the film with, in the same frame, so words and
 * picture cannot drift apart.
 *
 * Without scripts, or with reduced motion, none of this runs and the beats are
 * an ordinary column (see `.beat` in globals.css).
 */

/** Which beat is on screen, and the time of day it is there. */
export const useStory = create<{ beat: number; count: number; clock: string }>(() => ({
  beat: 0,
  count: 0,
  clock: '15:40',
}))

export function timeOfDay(minutes: number) {
  const t = Math.floor(minutes) % 1440
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/** Where the story turns, in px of scroll. */
export interface Cues {
  filmEnd: number
  nightStart: number
  nightFull: number
  dawnStart: number
  end: number
}

/** Half of a change of beat, in screens of scroll. */
const TURN = 0.3
/** How long a tall panel holds before and after it travels. */
const HOLD = 0.16
/** Below this many screens a second the hand has stopped. */
const STILL = 0.12
/** Once a change has got this far, letting go finishes it. */
const COMMIT = 0.45

const clamp = (n: number, a = 0, b = 1) => (n < a ? a : n > b ? b : n)
const out3 = (t: number) => 1 - (1 - t) ** 3
const in2 = (t: number) => t * t

interface Beat {
  el: HTMLElement
  fit: HTMLElement
  copy: HTMLElement
  lines: HTMLElement[]
  panel: boolean
  place: string
  /** Scroll position of the cut into this beat. */
  start: number
  len: number
  travel: number
  live: boolean | null
  move: string
  fade: string
  lineAt: number
}

export class Story {
  private beats: Beat[]
  private grades: { el: HTMLElement; place: string; shown: number }[]
  /** One per cut. -1 is before it, 1 is after it. */
  private turn: number[]
  private turnVel: number[]
  private vh = 1
  private end = 1
  private going = 1
  private lastPos = -1
  private fresh = true

  private constructor(private track: HTMLElement) {
    this.beats = [...track.querySelectorAll<HTMLElement>('.beat')].map((el) => ({
      el,
      fit: el.querySelector<HTMLElement>('.beat-fit')!,
      copy: el.querySelector<HTMLElement>('.beat-copy')!,
      lines: [...el.querySelectorAll<HTMLElement>('[data-line]')],
      panel: el.dataset.scene === 'panel',
      place: el.dataset.grade ?? el.dataset.place ?? 'low',
      start: 0,
      len: 0,
      travel: 0,
      live: null,
      move: '',
      fade: '',
      lineAt: -1,
    }))
    this.grades = [...track.querySelectorAll<HTMLElement>('.grade')].map((el) => ({
      el,
      place: el.dataset.place ?? '',
      shown: -1,
    }))
    this.turn = this.beats.map(() => -1)
    this.turnVel = this.beats.map(() => 0)
    track.classList.add('is-staged')
    track.addEventListener('focusin', this.onFocus)
    window.addEventListener('hashchange', this.toHash)
    useStory.setState({ beat: 0, count: this.beats.length })
  }

  static stage(): Story | null {
    const track = document.querySelector<HTMLElement>('.story')
    return track?.querySelector('.beat') ? new Story(track) : null
  }

  /** Reads the layout and sets the length of the track. */
  measure(): Cues {
    // The screen the words are laid out on, which a folding toolbar leaves alone.
    const vh = (this.vh = this.beats[0].fit.clientHeight)
    let at = 0
    this.beats.forEach((b, i) => {
      const css = getComputedStyle(b.fit)
      const room = b.fit.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)
      const over = b.copy.offsetHeight - room
      b.travel = over > 4 ? over : 0
      b.el.toggleAttribute('data-long', b.travel > 0)
      b.start = at
      const last = i === this.beats.length - 1
      const screens = last ? 0.95 : Number(b.el.dataset.length) || 1.5
      b.len = screens * vh + (b.travel ? b.travel + HOLD * vh : 0)
      at += b.len
    })
    this.end = at
    const stage = this.track.querySelector<HTMLElement>('.story-stage')!
    const height = `${Math.round(at + stage.offsetHeight)}px`
    if (this.track.style.height !== height) this.track.style.height = height
    this.fresh = true

    const cue = (name: string) => this.beats.find((b) => b.el.dataset.cue === name)?.start ?? at
    const night = cue('night')
    return {
      filmEnd: night,
      nightStart: night - vh * 0.12,
      nightFull: night + vh * 0.55,
      dawnStart: cue('dawn') - vh * 0.25,
      end: at,
    }
  }

  /** Draws the words for this moment. True while something is still moving. */
  frame(pos: number, vel: number, dt: number): boolean {
    const { beats, vh } = this
    const w = TURN * vh
    const speed = vel / vh
    const idle = Math.abs(speed) < STILL
    if (!idle) this.going = speed > 0 ? 1 : -1

    let busy = false
    for (let i = 1; i < beats.length; i++) {
      const raw = clamp((pos - beats[i].start) / w, -1, 1)
      const was = this.turn[i]
      let now = raw
      if (this.fresh && this.lastPos < 0) {
        now = raw > 0 ? 1 : -1
      } else if (idle) {
        // Never leave a line half there. The change carries on from the speed
        // the hand gave it and comes to rest at one end.
        const goal = Math.abs(raw) === 1 ? raw : raw * this.going > -COMMIT ? this.going : -this.going
        const om = 7
        const off = was - goal
        const tmp = (this.turnVel[i] + om * off) * dt
        const decay = Math.exp(-om * dt)
        this.turnVel[i] = (this.turnVel[i] - om * tmp) * decay
        now = goal + (off + tmp) * decay
        if (Math.abs(now - goal) < 0.002) {
          now = goal
          this.turnVel[i] = 0
        }
      } else {
        // Ahead of the hand after finishing on its own: wait to be caught up.
        const ahead = (was - raw) * this.going > 0
        now = ahead ? was : raw + (was - raw) * Math.exp(-dt / 0.09)
        if (Math.abs(now - raw) < 0.002) now = raw
        this.turnVel[i] = dt > 0 ? clamp((now - was) / dt, -6, 6) : 0
      }
      now = clamp(now, -1, 1)
      if (now !== was) busy = true
      this.turn[i] = now
    }
    if (!busy && !this.fresh && pos === this.lastPos) return false
    this.fresh = false
    this.lastPos = pos

    const glow: Record<string, number> = {}
    let current = 0
    beats.forEach((b, i) => {
      const a = i === 0 ? 1 : this.turn[i]
      const z = i === beats.length - 1 ? -1 : this.turn[i + 1]
      const arrive = clamp((a + 0.12) / 1.12)
      const leave = clamp((z + 1) / 0.94)
      if (a >= 0) current = i

      // The grade behind the words crosses over without a dip between beats.
      const near = (a + 1) / 2
      const gone = (z + 1) / 2
      const lit = near * near * (3 - 2 * near) - gone * gone * (3 - 2 * gone)
      glow[b.place] = (glow[b.place] ?? 0) + lit

      const seen = arrive > 0 && leave < 1
      const live = seen && arrive > 0.55 && leave < 0.4
      if (live !== b.live) {
        b.live = live
        b.el.toggleAttribute('data-live', live)
      }
      if (!seen) {
        if (b.fade !== '0') {
          b.fade = '0'
          b.fit.style.opacity = '0'
          b.fit.style.willChange = 'auto'
          b.lineAt = -1
        }
        return
      }

      const near3 = out3(arrive)
      const through = clamp((pos - b.start) / b.len)
      // Forward, always: a little on the way in, a breath while it holds, and
      // then past the lens.
      const scale = b.panel
        ? 0.975 + 0.025 * near3 + 0.035 * in2(leave)
        : 0.94 + 0.06 * near3 + 0.022 * through + 0.13 * in2(leave)
      const y = b.travel ? -clamp(pos - b.start - w - HOLD * vh, 0, b.travel) : 0
      const move = `translate3d(0,${y.toFixed(1)}px,0) scale(${scale.toFixed(4)})`
      if (move !== b.move) b.fit.style.transform = b.move = move
      const fade = (1 - leave * leave * (3 - 2 * leave)).toFixed(3)
      if (fade !== b.fade) {
        if (b.fade === '0' || b.fade === '') b.fit.style.willChange = 'transform, opacity'
        b.fit.style.opacity = b.fade = fade
      }
      if (arrive !== b.lineAt && i > 0) {
        b.lineAt = arrive
        const n = b.lines.length
        const step = n > 1 ? Math.min(0.13, 0.42 / (n - 1)) : 0
        const span = 1 - step * (n - 1)
        b.lines.forEach((line, k) => {
          const p = out3(clamp((arrive - k * step) / span))
          line.style.opacity = p.toFixed(3)
          line.style.transform = p === 1 ? 'none' : `translate3d(0,${((1 - p) * 30).toFixed(1)}px,0)`
        })
      }
    })

    for (const g of this.grades) {
      const v = Math.round(clamp(glow[g.place] ?? 0) * 200) / 200
      if (v !== g.shown) {
        g.shown = v
        g.el.style.opacity = String(v)
      }
    }

    const clock = this.clockAt(pos)
    const s = useStory.getState()
    if (s.beat !== current || s.clock !== clock) useStory.setState({ beat: current, clock })
    return true
  }

  /** The scene clock runs between the times the beats are set at. */
  private clockAt(pos: number) {
    const { beats, vh } = this
    const at = (i: number) => (i === 0 ? 0 : beats[i].start + TURN * vh)
    const min = (i: number) => Number(beats[i].el.dataset.clock)
    let i = beats.length - 1
    while (i > 0 && pos < at(i)) i--
    const next = beats[i + 1]
    const m = next ? min(i) + (min(i + 1) - min(i)) * clamp((pos - at(i)) / (at(i + 1) - at(i))) : min(i)
    return timeOfDay(m)
  }

  private go(top: number) {
    if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true, force: true })
    else window.scrollTo(0, top)
  }

  /** Tabbing into a beat that is off screen brings it on. */
  private onFocus = (e: FocusEvent) => {
    const target = e.target as HTMLElement
    const b = this.beats.find((x) => x.el.contains(target))
    if (!b || !target.matches(':focus-visible')) return
    const inside = target.getBoundingClientRect().top - b.copy.getBoundingClientRect().top
    const y = b.travel ? clamp(inside - this.vh * 0.35, 0, b.travel) + HOLD * this.vh : 0
    if (b.live && !b.travel) return
    this.go(b.start ? b.start + TURN * this.vh + y + 2 : 0)
  }

  /** The other pages link to /#the-invitation. */
  toHash = () => {
    const b = location.hash && this.beats.find((x) => `#${x.el.id}` === location.hash)
    if (b) this.go(b === this.beats[this.beats.length - 1] ? this.end : b.start + TURN * this.vh + 2)
  }

  dispose() {
    this.track.classList.remove('is-staged')
    this.track.removeEventListener('focusin', this.onFocus)
    window.removeEventListener('hashchange', this.toHash)
    this.track.style.height = ''
    for (const b of this.beats) {
      b.fit.removeAttribute('style')
      b.lines.forEach((l) => l.removeAttribute('style'))
    }
  }
}
