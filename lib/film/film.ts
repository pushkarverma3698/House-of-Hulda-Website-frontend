/**
 * The scroll film's source material, and the queue that brings it down.
 *
 * Only every second frame of the master is shipped. The motion between each
 * pair is shipped too, as a small atlas, and the shader uses it to synthesise
 * whatever position the scroll is actually at (see renderer.ts). That makes
 * the film continuous rather than 24 stills a second, at about a fifth of the
 * bytes the old image sequence cost.
 *
 * Assets are built by scripts/film/build_film.py.
 */
export type Variant = 'portrait' | 'landscape'

export const FILM_BASE = '/film-v3'
export const KEY_FRAMES = 120
export const LAST = KEY_FRAMES - 1

/** Mirrors the constants in build_film.py. */
export const FLOW = { cols: 10, range: 128 } as const

export const VARIANTS: Record<Variant, { w: number; h: number; tile: [number, number] }> = {
  portrait: { w: 720, h: 1280, tile: [45, 80] },
  landscape: { w: 1280, h: 720, tile: [80, 45] },
}

export const frameUrl = (v: Variant, i: number) =>
  `${FILM_BASE}/${v}/${String(i).padStart(3, '0')}.webp`

export const pickVariant = (): Variant =>
  window.innerWidth <= window.innerHeight ? 'portrait' : 'landscape'

/** The opening run, so the first scroll is on real neighbours immediately. */
const OPENING = 10
/** Then one frame in every STRIDE across the whole film. With those in hand
 *  any scroll position can be drawn, however far a first flick travels. */
const STRIDE = 8
const CONCURRENCY = 8

/** On data saver, or a link too slow for it, every second key frame is left
 *  out. The motion data covers the gap. */
const isLean = () => {
  const c = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!c && (!!c.saveData || /2g|3g/.test(c.effectiveType ?? ''))
}
const RETRIES = 3

/** What the curtain waits for. */
const ESSENTIAL: number[] = (() => {
  const s = new Set<number>()
  for (let i = 0; i < OPENING; i++) s.add(i)
  for (let i = 0; i < KEY_FRAMES; i += STRIDE) s.add(i)
  s.add(LAST)
  return [...s]
})()

async function fetchBlob(url: string): Promise<Blob> {
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await fetch(url)
      if (!r.ok) throw new Error(`${r.status} ${url}`)
      return await r.blob()
    } catch (e) {
      if (attempt >= RETRIES) throw e
      await new Promise((res) => setTimeout(res, 400 * 2 ** attempt))
    }
  }
}

export async function decode(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(blob, {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      })
    } catch {
      // Older Safari rejects the options bag, or the call altogether.
    }
  }
  const img = new Image()
  const url = URL.createObjectURL(blob)
  try {
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

export class FilmSource {
  readonly variant: Variant
  /** Compressed frames, held for the session. About 5 MB on a phone. */
  readonly blobs: (Blob | null)[] = new Array(KEY_FRAMES).fill(null)
  flow: Blob | null = null
  mask: Blob | null = null
  /** Where the viewer is, in key frames. Steers what is fetched next. */
  playhead = 0
  /** Resolves when any scroll position can be drawn. */
  readonly ready: Promise<void>

  private listeners = new Set<() => void>()
  private requested = new Set<number>()
  private essentialsLeft = ESSENTIAL.length + 1
  private resolveReady!: () => void
  private started = false
  private lean = false

  constructor(variant: Variant) {
    this.variant = variant
    this.ready = new Promise((r) => (this.resolveReady = r))
  }

  /** 0..1 over what the curtain waits for. */
  get progress() {
    return 1 - this.essentialsLeft / (ESSENTIAL.length + 1)
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  start() {
    if (this.started) return
    this.started = true
    this.lean = isLean()
    const base = `${FILM_BASE}/${this.variant}`
    fetchBlob(`${base}/flow.webp`)
      .then((b) => (this.flow = b))
      // Without motion data the film still plays, as cross-fades.
      .catch(() => {})
      .finally(() => this.essentialDone())
    for (let i = 0; i < CONCURRENCY; i++) void this.worker()
    void this.ready.then(() =>
      fetchBlob(`${base}/mask.webp`)
        .then((b) => {
          this.mask = b
          this.notify()
        })
        .catch(() => {})
    )
  }

  private essentialDone() {
    this.essentialsLeft--
    this.notify()
    if (this.essentialsLeft === 0) this.resolveReady()
  }

  private notify() {
    this.listeners.forEach((fn) => fn())
  }

  private next(): number {
    for (const i of ESSENTIAL) if (!this.requested.has(i)) return i
    // Then outwards from wherever the viewer is, favouring what lies ahead.
    let best = -1
    let bestCost = Infinity
    for (let i = 0; i < KEY_FRAMES; i++) {
      if (this.requested.has(i) || (this.lean && i % 2)) continue
      const d = i - this.playhead
      const cost = d >= 0 ? d : -d * 3
      if (cost < bestCost) {
        bestCost = cost
        best = i
      }
    }
    return best
  }

  private async worker() {
    for (let i = this.next(); i >= 0; i = this.next()) {
      this.requested.add(i)
      try {
        this.blobs[i] = await fetchBlob(frameUrl(this.variant, i))
      } catch {
        // A missing frame is drawn from its neighbours.
      }
      if (ESSENTIAL.includes(i)) this.essentialDone()
      else this.notify()
    }
  }
}

const sources = new Map<Variant, FilmSource>()

/** One source per orientation for the life of the page, so coming back to the
 *  home page from another route costs nothing. */
export function filmSource(variant: Variant): FilmSource {
  let s = sources.get(variant)
  if (!s) {
    s = new FilmSource(variant)
    sources.set(variant, s)
  }
  return s
}
