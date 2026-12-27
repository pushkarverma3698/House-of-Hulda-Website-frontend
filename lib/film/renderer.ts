import { FLOW, FilmSource, KEY_FRAMES, LAST, VARIANTS, decode } from './film'

/** Everything the picture depends on. All of it is continuous. */
export interface Look {
  /** Playhead in key frames, fractional. */
  x: number
  /** Playhead speed, key frames per second. */
  v: number
  /** 0..1 daylight → last light. */
  dusk: number
  /** 0..1 last light → full night with the lamps lit. */
  night: number
  /** 0..1 night → sunrise coming down the slope. */
  dawn: number
  /** Slow push-in that carries on after the footage ends. */
  zoom: number
  /** Seconds, for mist, stars and lamp flicker. */
  time: number
}

/** Decoded frames kept on the GPU: a ring around the playhead, plus a sparse
 *  floor across the film so a hard flick always has something to land on.
 *  720x1280 RGBA is 3.7 MB, so this tops out near 80 MB. */
const AHEAD = 7
const BEHIND = 3
const FLOOR_STRIDE = 12
const MAX_DECODES = 3

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB, uFlow, uMask, uNoise;
uniform vec2 uCover, uSrc, uTile, uAtlas, uTileUv, uRes;
uniform float uDa, uDb, uMix, uHasFlow, uHasMask;
uniform float uDusk, uNight, uDawn, uZoom, uTime, uSharp;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }

vec3 stars(vec2 uv, float dens){
  vec2 g = uv*dens; vec2 id = floor(g); vec2 f = fract(g)-.5;
  float h = hash(id);
  if (h < .80) return vec3(0.);
  vec2 o = (vec2(hash(id+7.1), hash(id+3.7))-.5)*.7;
  float mag = pow(hash(id+1.3), 6.);
  float r = length(f-o);
  float tw = .75 + .25*sin(uTime*(1.+3.*hash(id+9.2)) + h*40.);
  float s = smoothstep(.055+.075*mag, 0., r) * (.30+.9*mag) * tw;
  return s*mix(vec3(.75,.86,1.), vec3(1.,.90,.74), hash(id+5.5));
}

void main(){
  vec2 uv = (vUv-.5)*uCover/uZoom + vec2(.5, .5);

  vec2 m = vec2(0.);
  if (uHasFlow > .5) {
    vec2 half_ = .5/uTileUv;
    vec2 t = (uTile + clamp(uv, half_, 1.-half_))*uAtlas;
    m = (texture2D(uFlow, t).rg*255.-128.)/127.*${FLOW.range.toFixed(1)}/uSrc;
  }
  vec2 ua = uv - m*uDa, ub = uv + m*uDb;
  vec3 a = texture2D(uA, ua).rgb, b = texture2D(uB, ub).rgb;
  vec3 c = mix(a, b, uMix);

  // The master is 720p on a 3x display. Recover the edge contrast that
  // enlarging it costs, from whichever frame is dominant.
  vec2 px = 1.1/uSrc;
  vec3 n;
  if (uMix < .5) n = texture2D(uA,ua+vec2(px.x,0.)).rgb+texture2D(uA,ua-vec2(px.x,0.)).rgb+texture2D(uA,ua+vec2(0.,px.y)).rgb+texture2D(uA,ua-vec2(0.,px.y)).rgb - 4.*a;
  else           n = texture2D(uB,ub+vec2(px.x,0.)).rgb+texture2D(uB,ub-vec2(px.x,0.)).rgb+texture2D(uB,ub+vec2(0.,px.y)).rgb+texture2D(uB,ub-vec2(0.,px.y)).rgb - 4.*b;
  c -= clamp(n*uSharp, -.10, .10);
  c = clamp(c, 0., 1.);

  float n1 = texture2D(uNoise, uv*vec2(.9,1.3)+vec2(uTime*.010, uTime*.002)).r;
  float n2 = texture2D(uNoise, uv*vec2(1.9,2.6)-vec2(uTime*.016, -uTime*.003)).r;
  float mist = smoothstep(.30,.85,n1*.6+n2*.4) * smoothstep(.12,.42,uv.y)*(1.-smoothstep(.46,.80,uv.y));

  // Day, a touch more depth than the footage. Then last light: down, and cooler
  // in the shadows while the highlights hold their gold.
  vec3 day = mix(c, c*c*(3.-2.*c), .22);
  float L = lum(day);
  vec3 dusk = day*mix(vec3(.50,.53,.68), vec3(1.02,.78,.58), smoothstep(.12,.80,L))*.90;
  vec3 col = mix(day + mist*.05*vec3(1.,.93,.80), dusk + mist*.05*vec3(.8,.7,.8), uDusk);

  if (uNight > .001) {
    vec4 k = texture2D(uMask, uv)*uHasMask;
    float sky = k.r, lit = k.g, pane = k.b;

    vec3 ng = pow(day, vec3(1.35))*vec3(.115,.170,.300);
    vec3 skyCol = mix(vec3(.010,.021,.052), vec3(.050,.084,.150), smoothstep(-.05,.36,uv.y));
    float band = texture2D(uNoise, vec2(uv.x*.7+uv.y*.9, uv.y*.5-uv.x*.35)).r;
    float milky = smoothstep(.34,.0,abs((uv.x-.5)*uSrc.x/uSrc.y*.8 + uv.y*.9 - .16))*(.35+.9*band*band);
    skyCol += milky*vec3(.050,.062,.105);
    vec2 sp = uv*uSrc/uSrc.y;
    float starFade = 1.-smoothstep(.16,.34,uv.y);
    vec3 st = (stars(sp,34.)+stars(sp+4.2,62.)*(.55+.9*milky)+stars(sp+9.7,96.)*.7*milky)*starFade;
    ng = mix(ng, skyCol, sky) + st*sky*smoothstep(.35,1.,uNight);
    ng += mist*vec3(.030,.044,.075);

    // The lamps come on after the light has gone, not with it.
    float lamp = smoothstep(.45,.95,uNight)*(1.-smoothstep(.15,.75,uDawn));
    float fl = .93+.05*sin(uTime*2.1)*sin(uTime*3.7+1.)+.02*sin(uTime*11.);
    vec3 warm = vec3(1.,.56,.20);
    ng += lamp*fl*(lit*warm*(pow(L,.8)*1.35+.035) + pane*vec3(1.,.70,.34)*(.42+.4*L));

    col = mix(col, ng, uNight);

    // Sunrise: the light arrives at the ridge and slides down to the house.
    if (uDawn > .001) {
      vec3 lift = pow(day, vec3(.80))*1.06;
      float Ld = lum(lift);
      // Half-drain the daylight first: amber over full green foliage reads lime.
      lift = mix(vec3(Ld), lift, .5);
      vec3 dw = lift*mix(vec3(.72,.66,.84), vec3(1.16,.86,.62), smoothstep(.12,.70,Ld));
      vec3 skyD = mix(vec3(.30,.33,.52), vec3(.78,.50,.50), smoothstep(-.02,.17,uv.y));
      skyD = mix(skyD, vec3(.98,.58,.38), smoothstep(.14,.36,uv.y));
      dw = mix(dw, skyD*(.70+.30*Ld), sky*.90);
      // The sun itself, low behind the trees.
      vec2 sun = (uv-vec2(.24,.31))*vec2(uSrc.x/uSrc.y,1.);
      dw += exp(-dot(sun,sun)*14.)*.22*vec3(1.,.52,.28)*uDawn;
      dw += mist*.10*vec3(1.,.72,.55);
      // Scale down past white instead of clipping, which turns orange to lime.
      dw /= max(1., max(dw.r, max(dw.g, dw.b)));
      float edge = smoothstep(uv.y*.95-.05, uv.y*.95+.42, uDawn*1.42);
      col = mix(col, dw, edge);
    }
  }

  vec2 q = vUv-.5;
  col *= 1.-dot(q,q)*.55;
  float g = hash(vUv*uRes*.5+fract(floor(uTime*18.)*.137)*91.7)-.5;
  col += g*(.024+.016*uNight);
  // Break up banding in the night gradient.
  gl_FragColor = vec4(col + (hash(vUv*uRes)-.5)/255., 1.);
}`

const UNIFORMS = [
  'uA', 'uB', 'uFlow', 'uMask', 'uNoise', 'uCover', 'uSrc', 'uTile', 'uAtlas', 'uTileUv', 'uRes',
  'uDa', 'uDb', 'uMix', 'uHasFlow', 'uHasMask',
  'uDusk', 'uNight', 'uDawn', 'uZoom', 'uTime', 'uSharp',
] as const

/** Tileable value noise, for mist and the Milky Way. */
function noisePixels(size: number): Uint8Array {
  const out = new Float32Array(size * size)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  let amp = 0.5
  for (let cells = 4; cells <= 32; cells *= 2, amp *= 0.55) {
    const lat = Array.from({ length: cells * cells }, rnd)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cells
        const fy = (y / size) * cells
        const x0 = Math.floor(fx)
        const y0 = Math.floor(fy)
        const sx = (fx - x0) ** 2 * (3 - 2 * (fx - x0))
        const sy = (fy - y0) ** 2 * (3 - 2 * (fy - y0))
        const at = (cx: number, cy: number) => lat[(cy % cells) * cells + (cx % cells)]
        const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx
        const bot = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx
        out[y * size + x] += (top + (bot - top) * sy) * amp
      }
    }
  }
  const px = new Uint8Array(size * size * 4)
  for (let i = 0; i < out.length; i++) {
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = Math.min(255, out[i] * 255)
    px[i * 4 + 3] = 255
  }
  return px
}

type Slot = { tex: WebGLTexture; sized: boolean }

export class FilmRenderer {
  private gl: WebGLRenderingContext
  private u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>
  private frames = new Map<number, Slot>()
  private free: Slot[] = []
  private decoding = new Set<number>()
  private pending = new Map<number, ImageBitmap | HTMLImageElement>()
  private failed = new Set<number>()
  private flowTex: WebGLTexture | null = null
  private maskTex: WebGLTexture | null = null
  private loadingAux = new Set<string>()
  private dead = false
  /** Set whenever something arrived that would change the current picture. */
  dirty = true

  private constructor(
    private canvas: HTMLCanvasElement,
    gl: WebGLRenderingContext,
    private src: FilmSource
  ) {
    this.gl = gl
    const sh = (type: number, code: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('film program did not link')
    gl.useProgram(prog)
    for (const n of UNIFORMS) this.u[n] = gl.getUniformLocation(prog, n)

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)

    ;(['uA', 'uB', 'uFlow', 'uMask', 'uNoise'] as const).forEach((n, i) => gl.uniform1i(this.u[n], i))
    const spec = VARIANTS[src.variant]
    const rows = Math.ceil(KEY_FRAMES / FLOW.cols)
    gl.uniform2f(this.u.uSrc, spec.w, spec.h)
    gl.uniform2f(this.u.uAtlas, 1 / FLOW.cols, 1 / rows)
    gl.uniform2f(this.u.uTileUv, spec.tile[0], spec.tile[1])

    // The flow atlas is numbers, not colour.
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    const noise = this.texture(gl.REPEAT)
    gl.activeTexture(gl.TEXTURE4)
    gl.bindTexture(gl.TEXTURE_2D, noise)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, noisePixels(128))
  }

  static create(canvas: HTMLCanvasElement, src: FilmSource): FilmRenderer | null {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
    if (!gl || gl.isContextLost()) return null
    try {
      return new FilmRenderer(canvas, gl, src)
    } catch (e) {
      console.warn('[film] WebGL unavailable', e)
      return null
    }
  }

  private texture(wrap: number): WebGLTexture {
    const gl = this.gl
    const t = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE5)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    return t
  }

  private aux(name: 'flow' | 'mask') {
    const blob = this.src[name]
    if (!blob || this.loadingAux.has(name)) return
    this.loadingAux.add(name)
    decode(blob)
      .then((img) => {
        if (this.dead) return
        const gl = this.gl
        const t = this.texture(gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        if ('close' in img) img.close()
        if (name === 'flow') this.flowTex = t
        else this.maskTex = t
        this.dirty = true
      })
      .catch(() => {})
  }

  private wanted(x: number, v: number): Set<number> {
    // Lead the playhead by what it will cover while a decode is in flight.
    const c = Math.max(0, Math.min(LAST, x + v * 0.1))
    const back = v < -1
    const lo = Math.floor(c) - (back ? AHEAD : BEHIND)
    const hi = Math.ceil(c) + (back ? BEHIND : AHEAD)
    const want = new Set<number>([Math.floor(x), Math.min(LAST, Math.floor(x) + 1)])
    for (let i = Math.max(0, lo); i <= Math.min(LAST, hi); i++) want.add(i)
    for (let i = 0; i < KEY_FRAMES; i += FLOOR_STRIDE) want.add(i)
    want.add(LAST)
    return want
  }

  /** Decode towards the playhead, upload at most `budget` frames, evict. */
  private stream(x: number, v: number) {
    const gl = this.gl
    const want = this.wanted(x, v)
    const near = (a: number, b: number) => Math.abs(a - x) - Math.abs(b - x)

    let budget = Math.abs(v) > 40 ? 2 : 1
    for (const i of [...this.pending.keys()].sort(near)) {
      const img = this.pending.get(i)!
      if (want.has(i) && budget === 0) continue
      this.pending.delete(i)
      if (want.has(i)) {
        budget--
        const slot = this.free.pop() ?? { tex: this.texture(gl.CLAMP_TO_EDGE), sized: false }
        gl.activeTexture(gl.TEXTURE5)
        gl.bindTexture(gl.TEXTURE_2D, slot.tex)
        if (slot.sized) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img)
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        slot.sized = true
        this.frames.set(i, slot)
        this.dirty = true
      }
      if ('close' in img) img.close()
    }

    for (const [i, slot] of this.frames) {
      if (!want.has(i)) {
        this.frames.delete(i)
        this.free.push(slot)
      }
    }

    if (this.decoding.size >= MAX_DECODES) return
    for (const i of [...want].sort(near)) {
      if (this.decoding.size >= MAX_DECODES) break
      const blob = this.src.blobs[i]
      if (!blob || this.frames.has(i) || this.pending.has(i) || this.decoding.has(i) || this.failed.has(i)) continue
      this.decoding.add(i)
      decode(blob)
        .then((img) => {
          if (this.dead) return 'close' in img ? img.close() : undefined
          this.pending.set(i, img)
          this.dirty = true
        })
        .catch(() => this.failed.add(i))
        .finally(() => this.decoding.delete(i))
    }
  }

  /** Decoded and uploaded far enough to start moving. */
  get primed() {
    return this.frames.has(0) && this.frames.has(1) && this.frames.has(2) && !!this.flowTex
  }

  resize(cssW: number, cssH: number, scale: number) {
    const w = Math.round(cssW * scale)
    const h = Math.round(cssH * scale)
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
      this.dirty = true
    }
  }

  /** Returns the gap, in key frames, the picture was drawn across; -1 if
   *  nothing could be drawn yet. */
  draw(look: Look): number {
    const gl = this.gl
    if (gl.isContextLost()) return -1
    const x = Math.max(0, Math.min(LAST, look.x))
    this.aux('flow')
    this.aux('mask')
    this.stream(x, look.v)

    let a = -1
    let b = -1
    for (const i of this.frames.keys()) {
      if (i <= x && i > a) a = i
      if (i >= x && (b < 0 || i < b)) b = i
    }
    if (a < 0) a = b
    if (b < 0) b = a
    if (a < 0) return -1

    const spec = VARIANTS[this.src.variant]
    const { width: W, height: H } = this.canvas
    const sa = W / H
    const fa = spec.w / spec.h
    const cover: [number, number] = sa > fa ? [1, fa / sa] : [sa / fa, 1]
    const tile = Math.min(Math.floor(x), LAST - 1)

    gl.viewport(0, 0, W, H)
    const bind = (unit: number, tex: WebGLTexture | null) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
    }
    bind(0, this.frames.get(a)!.tex)
    bind(1, this.frames.get(b)!.tex)
    bind(2, this.flowTex)
    bind(3, this.maskTex)

    const u = this.u
    gl.uniform2f(u.uCover, cover[0], cover[1])
    gl.uniform2f(u.uRes, W, H)
    gl.uniform2f(u.uTile, tile % FLOW.cols, Math.floor(tile / FLOW.cols))
    gl.uniform1f(u.uDa, x - a)
    gl.uniform1f(u.uDb, b - x)
    gl.uniform1f(u.uMix, a === b ? 0 : (x - a) / (b - a))
    gl.uniform1f(u.uHasFlow, this.flowTex ? 1 : 0)
    // The mask is drawn for the last frame, so it only means anything there.
    gl.uniform1f(u.uHasMask, this.maskTex ? Math.max(0, Math.min(1, x - LAST + 2)) : 0)
    gl.uniform1f(u.uDusk, look.dusk)
    gl.uniform1f(u.uNight, look.night)
    gl.uniform1f(u.uDawn, look.dawn)
    gl.uniform1f(u.uZoom, look.zoom)
    gl.uniform1f(u.uTime, look.time % 3600)
    // Sharpening a frame that is moving fast only sharpens noise.
    gl.uniform1f(u.uSharp, 0.16 * Math.max(0.25, 1 - Math.abs(look.v) / 60))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.dirty = false
    return b - a
  }

  dispose() {
    this.dead = true
    const gl = this.gl
    for (const s of [...this.frames.values(), ...this.free]) gl.deleteTexture(s.tex)
    for (const t of [this.flowTex, this.maskTex]) if (t) gl.deleteTexture(t)
    for (const img of this.pending.values()) if ('close' in img) img.close()
    this.frames.clear()
    this.pending.clear()
    this.free = []
  }
}
