'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { FilmSource, LAST, VARIANTS, decode, filmSource, frameUrl, pickVariant } from '@/lib/film/film'
import { FilmRenderer, type Look } from '@/lib/film/renderer'
import { useCurtain } from '@/lib/film/curtain'
import { Story, timeOfDay, useStory, type Cues } from '@/lib/film/story'

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)
const smooth = (a: number, b: number, n: number) => {
  const t = clamp01((n - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Seconds the playhead takes to catch the finger. Enough to turn the steps a
 *  touch screen reports into one continuous move, too little to feel as lag. */
const SETTLE_TOUCH = 0.16
const SETTLE_WHEEL = 0.1

/** After the curtain the film rolls on its own for a moment, so the first
 *  thing anyone sees is the valley moving. */
const ROLL_FRAMES = 6.5
const ROLL_SECONDS = 2.8

/** With no input the shot keeps drifting, then rests to save the battery. */
const REST_AFTER = 24
const IDLE_FPS = 30

const QUALITY = [1, 0.8, 0.64, 0.5]

/** With reduced motion the beats are a plain column and the film cuts from one
 *  still to the next. This finds where. */
function measureColumn(scroller: HTMLElement): Cues & { tops: number[]; clocks: string[] } {
  const vh = scroller.clientHeight
  const origin = scroller.getBoundingClientRect().top - scroller.scrollTop
  const end = Math.max(1, scroller.scrollHeight - vh)
  const beats = [...scroller.querySelectorAll<HTMLElement>('.beat')]
  const tops = beats.map((b) => Math.min(end, b.getBoundingClientRect().top - origin))
  const cue = (name: string, or: number) => tops[beats.findIndex((b) => b.dataset.cue === name)] ?? or
  const night = cue('night', end * 0.45)
  return {
    filmEnd: night - vh * 0.15,
    nightStart: night - vh * 0.25,
    nightFull: night,
    dawnStart: Math.min(cue('dawn', end) - vh * 0.55, end - vh * 0.6),
    end,
    tops,
    clocks: beats.map((b) => timeOfDay(Number(b.dataset.clock))),
  }
}

function lookAt(s: number, b: Cues, lead: number): Omit<Look, 'v' | 'time'> {
  const p = clamp01(s / b.filmEnd)
  return {
    x: lead + (LAST - lead) * p,
    dusk: smooth(0.5, 1, p),
    night: smooth(b.nightStart, b.nightFull, s),
    dawn: clamp01((s - b.dawnStart) / (b.end - b.dawnStart)),
    // Carries the move on once the footage has run out.
    zoom: 1 + 0.07 * smooth(b.filmEnd * 0.94, b.end, s),
  }
}

/** For the few browsers without WebGL: the nearest frame, and CSS for night. */
class StillRenderer {
  dirty = true
  private images = new Map<number, ImageBitmap | HTMLImageElement>()
  private busy = false
  private constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private src: FilmSource
  ) {}
  static create(canvas: HTMLCanvasElement, src: FilmSource) {
    const ctx = canvas.getContext('2d', { alpha: false })
    return ctx ? new StillRenderer(canvas, ctx, src) : null
  }
  get primed() {
    return this.images.size > 0
  }
  resize(w: number, h: number) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
      this.dirty = true
    }
  }
  draw(look: Look) {
    const want = Math.round(look.x)
    const blob = this.src.blobs[want]
    if (blob && !this.images.has(want) && !this.busy) {
      this.busy = true
      decode(blob)
        .then((img) => {
          this.images.set(want, img)
          if (this.images.size > 10) {
            const far = [...this.images.keys()].sort((a, b) => Math.abs(b - want) - Math.abs(a - want))[0]
            const old = this.images.get(far)!
            if ('close' in old) old.close()
            this.images.delete(far)
          }
          this.dirty = true
        })
        .catch(() => {})
        .finally(() => (this.busy = false))
    }
    const near = [...this.images.keys()].sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0]
    if (near === undefined) return -1
    const { width: W, height: H } = this.canvas
    const spec = VARIANTS[this.src.variant]
    const k = Math.max(W / spec.w, H / spec.h) * look.zoom
    this.ctx.drawImage(this.images.get(near)!, (W - spec.w * k) / 2, (H - spec.h * k) / 2, spec.w * k, spec.h * k)
    this.ctx.fillStyle = `rgba(8,14,30,${0.75 * look.night * (1 - look.dawn)})`
    this.ctx.fillRect(0, 0, W, H)
    this.dirty = false
    return 0
  }
  dispose() {
    this.images.forEach((i) => 'close' in i && i.close())
    this.images.clear()
  }
}

export function FilmStage() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const scroller = document.getElementById('scroll-wrapper')
    if (!host || !scroller) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const settle = window.matchMedia('(pointer: coarse)').matches ? SETTLE_TOUCH : SETTLE_WHEEL
    document.documentElement.classList.add('film-on')

    let canvas: HTMLCanvasElement
    let source: FilmSource
    let renderer: FilmRenderer | StillRenderer | null = null
    let unsub = () => {}
    const story = still ? null : Story.stage(scroller)
    let tops: number[] = []
    let clocks: string[] = []
    const measure = (): Cues => {
      if (story) return story.measure()
      const column = measureColumn(scroller)
      tops = column.tops
      clocks = column.clocks
      return column
    }
    let beats = measure()
    story?.toHash()
    let quality = 0
    let pos = scroller.scrollTop
    let vel = 0
    let last = 0
    let shownX = -1
    let openedAt = -1
    let activeAt = performance.now()
    let drawnAt = 0
    let visible = false

    const fit = () => {
      if (!renderer) return
      const w = host.clientWidth
      const h = host.clientHeight
      // The source is 720p. Past roughly twice its size more pixels only cost
      // battery.
      const dpr = Math.min(window.devicePixelRatio || 1, 2, 1920 / w)
      renderer.resize(w, h, dpr * QUALITY[quality])
    }

    const mount = () => {
      source = filmSource(pickVariant())
      source.start()
      renderer?.dispose()
      canvas?.remove()
      canvas = document.createElement('canvas')
      canvas.className = 'film-canvas'
      canvas.setAttribute('aria-hidden', 'true')
      visible = false
      host.appendChild(canvas)
      renderer = FilmRenderer.create(canvas, source) ?? StillRenderer.create(canvas, source)
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        renderer = null
      })
      // The GPU was taken away (a long time in the background, usually). Start
      // again on a fresh canvas; the frames are still in memory.
      canvas.addEventListener('webglcontextrestored', mount)
      unsub()
      unsub = source.subscribe(() => {
        if (renderer) renderer.dirty = true
        useCurtain.setState({ progress: source.progress })
      })
      fit()
    }

    /**
     * Watches real frame times and gives up resolution before smoothness. If a
     * step down does not help, the limit is the browser (Low Power Mode caps
     * at 30) rather than the GPU, so the sharpness is handed back.
     */
    const times: number[] = []
    let before = 0
    let settled = false
    const pace = (ms: number) => {
      if (settled || ms > 250) return
      times.push(ms)
      if (times.length < 45) return
      const mid = times.sort((a, b) => a - b)[22]
      times.length = 0
      if (before && mid > before * 0.88) {
        quality--
        settled = true
      } else if (mid > 21 && quality < QUALITY.length - 1) {
        before = mid
        quality++
      } else {
        before = 0
        return
      }
      fit()
    }

    const tick = () => {
      if (document.hidden) {
        last = 0
        return
      }
      const now = performance.now()
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      const raw = last ? now - last : 0
      last = now

      const target = Math.max(0, Math.min(beats.end, scroller.scrollTop))
      const was = pos
      if (still) {
        pos = tops.reduce((a, t) => (Math.abs(t - target) < Math.abs(a - target) ? t : a), 0)
        const beat = tops.indexOf(pos)
        if (beat >= 0 && beat !== useStory.getState().beat) useStory.setState({ beat, count: tops.length, clock: clocks[beat] })
      } else {
        // Critically damped: no overshoot, no visible start or stop.
        const om = 2 / settle
        const k = om * dt
        const decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k)
        const off = pos - target
        const tmp = (vel + om * off) * dt
        vel = (vel - om * tmp) * decay
        pos = target + (off + tmp) * decay
        if (Math.abs(pos - target) < 0.05 && Math.abs(vel) < 0.5) {
          pos = target
          vel = 0
        }
      }

      const moving = pos !== target || pos !== was || vel !== 0
      // Same position, same frame as the picture below.
      const speaking = story?.frame(pos, vel, dt) ?? false
      if (!renderer) return
      if (moving || speaking) activeAt = now

      if (openedAt < 0 && useCurtain.getState().open) {
        openedAt = target > 4 ? now - ROLL_SECONDS * 1000 : now
        activeAt = now
      }
      const roll = still ? 1 : openedAt < 0 ? 0 : clamp01((now - openedAt) / 1000 / ROLL_SECONDS)
      const rolling = openedAt >= 0 && roll < 1

      const idle = (now - activeAt) / 1000
      const resting = idle > REST_AFTER
      const idleStep = !moving && !rolling && !speaking
      if (idleStep && !renderer.dirty) {
        if (still || resting) return
        if (now - drawnAt < 1000 / IDLE_FPS - 4) return
      }

      const look = lookAt(pos, beats, ROLL_FRAMES * (1 - Math.pow(1 - roll, 3)))
      if (!still && openedAt >= 0) {
        // Drift: a fraction of a frame either way, fading in as the hand
        // leaves and out again before the shot rests.
        const swell = smooth(0.4, 3, idle) * (1 - smooth(REST_AFTER - 4, REST_AFTER, idle))
        const room = Math.min(1, look.x / 2, (LAST - look.x) / 2)
        look.x += 0.45 * swell * room * Math.sin((now - activeAt) / 1450)
      }
      const v = shownX < 0 ? 0 : (look.x - shownX) / dt
      shownX = look.x
      source.playhead = look.x

      const gap = renderer.draw({ ...look, v, time: still ? 0 : now / 1000 })
      drawnAt = now
      if (gap >= 0 && !visible) {
        visible = true
        canvas.style.opacity = '1'
      }
      if (!useCurtain.getState().ready && source.progress === 1 && (renderer.primed || target > 4) && visible) {
        useCurtain.setState({ ready: true })
      }
      if (moving && raw) pace(raw)
      window.__filmProbe?.push({ now, target, pos, x: look.x, gap, quality, night: look.night, dawn: look.dawn })
    }

    const relayout = () => {
      beats = measure()
      if (source.variant !== pickVariant()) mount()
      else fit()
      if (renderer) renderer.dirty = true
    }

    mount()
    const ro = new ResizeObserver(relayout)
    ro.observe(host)
    const content = document.getElementById('scroll-content')
    if (content) ro.observe(content)
    // A web font or an opened detail can change how tall a panel is.
    scroller.querySelectorAll('.beat-copy').forEach((el) => ro.observe(el))
    const wake = () => (activeAt = performance.now())
    window.addEventListener('pointerdown', wake, { passive: true })
    document.addEventListener('visibilitychange', wake)
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      window.removeEventListener('pointerdown', wake)
      document.removeEventListener('visibilitychange', wake)
      unsub()
      canvas.removeEventListener('webglcontextrestored', mount)
      story?.dispose()
      renderer?.dispose()
      canvas.remove()
      document.documentElement.classList.remove('film-on')
    }
  }, [])

  return (
    <div ref={hostRef} className="film-stage" aria-hidden="true">
      <picture>
        <source media="(orientation: landscape)" srcSet={frameUrl('landscape', 0)} />
        {/* Not next/image: this must be byte-for-byte the film's first frame. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frameUrl('portrait', 0)} alt="" fetchPriority="high" decoding="async" className="film-poster" />
      </picture>
    </div>
  )
}

declare global {
  interface Window {
    /** Set to an array before load to record what the film actually drew. */
    __filmProbe?: { now: number; target: number; pos: number; x: number; gap: number; quality: number; night: number; dawn: number }[]
  }
}
