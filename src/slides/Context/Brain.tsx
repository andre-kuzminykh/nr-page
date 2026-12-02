import {
  BrainCircuit,
  CalendarDays,
  Database,
  FileText,
  GitBranch,
  HardDrive,
  Hash,
  Mail,
  MessageCircle,
  Plug,
  Send,
  Sheet,
  Video,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { L } from '../../i18n/lang'
import { brain3d, CX, CY, route, type Brain3D } from './brain3d'

/*
 * The shared context as a brain — now a volume (brain3d.ts): the familiar side silhouette, two
 * hemispheres, a few hundred points and connections, turning slowly and leaning a little towards the
 * pointer. Depth is drawn plainly: the near side is brighter and finer, the far side recedes.
 * The tools are nodes on its near side. The AI Superagent sits inside and runs strictly along the
 * connections through the tools of the task: the connections on its way light up and thicken, each tool
 * swells as it arrives and shows its icon, its name appears and fades. Then a fast wave runs the whole
 * way again, the way fades out the way it came, and the next task comes.
 *
 * Colours follow the one rule of the product's diagrams: grey is a system, violet is AI. A connection on
 * the way takes the colour of the block it leaves — out of the AI Superagent it is violet, from one tool
 * to the next it is grey. No gradients: the light only travels along the connections.
 */

interface ToolNode {
  /** Where the tool sits on the side picture (the old picture's coordinates). */
  at: [number, number]
  icon: LucideIcon
  label: string
}

/** The Superagent sits inside; the tools around it on the near side. */
const CORE: ToolNode = { at: [270, 223.4], icon: BrainCircuit, label: 'AI Superagent' }
/** The core's name on screen, in the page's language (the ways find it by `label`). */
const coreName = () => L('AI Superagent', 'ИИ-суперагент')
const TOOLS: ToolNode[] = [
  // conversations and time — up and along the top to the front
  { at: [189.8, 128.2], icon: Mail, label: 'Gmail' },
  { at: [130.9, 78.1], icon: CalendarDays, label: 'Calendar' },
  { at: [254, 41.3], icon: Video, label: 'Meet' },
  { at: [382.4, 44.7], icon: Hash, label: 'Slack' },
  { at: [494.8, 88.1], icon: Send, label: 'Telegram' },
  { at: [564.3, 171.6], icon: MessageCircle, label: 'WhatsApp' },
  // knowledge and data — down and along the bottom to the front
  { at: [216.6, 265.1], icon: HardDrive, label: 'Drive' },
  { at: [114.9, 305.2], icon: FileText, label: 'Docs' },
  { at: [237.9, 360.3], icon: Sheet, label: 'Sheets' },
  { at: [366.3, 345.3], icon: Database, label: 'Apollo' },
  { at: [468, 288.5], icon: GitBranch, label: 'Code' },
  { at: [558.9, 248.4], icon: Plug, label: 'APIs' },
]
const NODES = [CORE, ...TOOLS]

/**
 * Commands to the AI Superagent. Each one takes its own way from the core through the tools it
 * needs; together the three reach every tool of the context.
 */
export const COMMANDS: { text: () => string; way: string[] }[] = [
  { text: () => L('Find new leads and book demos', 'Найди новых клиентов и назначь демо'), way: ['Apollo', 'Sheets', 'Gmail', 'Calendar'] },
  { text: () => L('Sum up today’s calls for the team', 'Собери итоги сегодняшних созвонов для команды'), way: ['Meet', 'Docs', 'Slack', 'Telegram'] },
  { text: () => L('Collect feedback and ship the fix', 'Собери отзывы и выкати исправление'), way: ['WhatsApp', 'Drive', 'Code', 'APIs'] },
]

/**
 * While the visitor writes their own task, the brain does not go dark: the AI Superagent keeps walking
 * its context, and as soon as the task names a tool (or a thing that lives in one — a letter, a call,
 * a table, a bug) its way goes through that tool. Words in English and Russian; at most four stops.
 */
const WORDS: [string, string[]][] = [
  ['Gmail', ['mail', 'inbox', 'letter', 'почт', 'письм', 'рассылк']],
  ['Calendar', ['calendar', 'schedule', 'book ', 'slot', 'календар', 'расписан', 'запиш']],
  ['Meet', ['meet', 'call', 'zoom', 'созвон', 'звонк', 'звонок', 'встреч', 'митинг']],
  ['Slack', ['slack', 'слак']],
  ['Telegram', ['telegram', 'телеграм']],
  ['WhatsApp', ['whatsapp', 'ватсап', 'вотсап']],
  ['Drive', ['drive', 'file', 'folder', 'диск', 'файл', 'папк']],
  ['Docs', ['doc', 'report', 'brief', 'отчёт', 'отчет', 'документ', 'бриф']],
  ['Sheets', ['sheet', 'table', 'excel', 'budget', 'таблиц', 'бюджет']],
  ['Apollo', ['lead', 'prospect', 'apollo', 'лид', 'клиент']],
  ['Code', ['code', 'bug', 'fix', 'deploy', 'github', 'site', 'код', 'баг', 'ошибк', 'сайт']],
  ['APIs', ['api', 'integrat', 'webhook', 'crm', 'интеграц', 'срм']],
]
export function wayOf(text: string): string[] | null {
  const t = ` ${text.toLowerCase()} `
  const hits: [number, string][] = []
  for (const [tool, words] of WORDS) {
    let at = Infinity
    for (const w of words) {
      const i = t.indexOf(w)
      if (i >= 0 && i < at) at = i
    }
    if (at < Infinity) hits.push([at, tool])
  }
  if (!hits.length) return null
  return hits
    .sort((a, b) => a[0] - b[0])
    .slice(0, 4)
    .map((h) => h[1])
}

/* the walk — the same pace as before */
const POP = 200
const GAP = 260
const SPEED = 0.38 // units per ms along the connections
const WAVE = 3.4
const FADE = 3
const HOLD = 700
const LEAD = 250

/* the turn: a quarter-view from the front and above, swaying slowly; the pointer leans it a little */
const YAW = 0.2
const PITCH = 0.22
const SWAY = 0.24
const SWAY_MS = 17000
const LEAN = 0.12
/** Camera distance, in brain units: enough perspective to read as depth, not as a fisheye. */
const CAM = 1200

/** Colours: grey — a system (the tools, the context itself), violet — AI. */
const GREY = '222, 226, 236'
const GREY_DIM = '176, 182, 198'
const VIOLET = '180, 147, 255'
const VIOLET_DEEP = '139, 85, 246'

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
const out3 = (u: number) => 1 - (1 - u) ** 3
const backOut = (t: number) => {
  const u = t - 1
  return 1 + 2.70158 * u * u * u + 1.70158 * u * u
}
const hash = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

interface Leg {
  from: number
  to: number
  pts: number[]
  len: number
  st: number
  du: number
  /** The colour of the block it leaves. */
  col: string
}

interface Plan {
  /** Point number of each node. */
  at: number[]
  arr: number[]
  legs: Leg[]
  segs: { a: number; b: number; l0: number; len: number; leg: number; t1: number; tm: number }[]
  mids: { p: number; leg: number; t: number }[]
  W0: number
  D0: number
  CL: number
}

/** Each node's point on the near side, once. */
let nodeAt: number[] | null = null
function nodePoints(g: Brain3D) {
  if (nodeAt) return nodeAt
  const used = new Set<number>([g.core])
  // pulled a little towards the middle: the tools sit on the side of the brain, not on its rim
  nodeAt = NODES.map((n, i) => (i === 0 ? g.core : g.near(CX + (n.at[0] - CX) * 0.84, CY + (n.at[1] - CY) * 0.8, used)))
  return nodeAt
}

const dist3 = (g: Brain3D, a: number, b: number) =>
  Math.hypot(g.p[a * 3] - g.p[b * 3], g.p[a * 3 + 1] - g.p[b * 3 + 1], g.p[a * 3 + 2] - g.p[b * 3 + 2])

/** The way of one command: the arrival time at each tool (Infinity: not on this way), its legs and timeline. */
function plan(stops: string[]): Plan {
  const g = brain3d()
  const at = nodePoints(g)
  const way = [0, ...stops.map((label) => NODES.findIndex((n) => n.label === label)).filter((k) => k > 0)]
  const arr: number[] = new Array(NODES.length).fill(Infinity)
  arr[0] = POP
  const legs: Leg[] = []
  const taken = new Set<string>()
  for (let k = 1; k < way.length; k++) {
    const a = way[k - 1]
    const b = way[k]
    // the way goes round the other tools and the core: not through them, nor right over them on the side
    const avoid = new Set<number>()
    at.forEach((p, k) => {
      if (k === a || k === b) return
      for (let q = 0; q < g.p.length / 3; q++)
        if (Math.hypot(g.p[q * 3] - g.p[p * 3], g.p[q * 3 + 1] - g.p[p * 3 + 1]) < 30) avoid.add(q)
    })
    avoid.delete(at[a])
    avoid.delete(at[b])
    const pts = route(g, at[a], at[b], avoid, taken)
    for (let j = 1; j < pts.length; j++) taken.add(pts[j - 1] < pts[j] ? `${pts[j - 1]},${pts[j]}` : `${pts[j]},${pts[j - 1]}`)
    let len = 0
    for (let j = 1; j < pts.length; j++) len += dist3(g, pts[j - 1], pts[j])
    const du = Math.max(600, len / SPEED)
    const st = arr[a] + GAP
    legs.push({ from: a, to: b, pts, len, st, du, col: a === 0 ? VIOLET : GREY })
    arr[b] = st + du
  }
  const segs: Plan['segs'] = []
  const mids: Plan['mids'] = []
  const legT = (Lg: Leg, l: number) => {
    const f = clamp(l / Lg.len, 0, 1)
    let lo = 0
    let hi = 1
    for (let q = 0; q < 24; q++) {
      const m = (lo + hi) / 2
      if (ease(m) < f) lo = m
      else hi = m
    }
    return Lg.st + ((lo + hi) / 2) * Lg.du
  }
  legs.forEach((Lg, li) => {
    let acc = 0
    for (let k = 1; k < Lg.pts.length; k++) {
      const a = Lg.pts[k - 1]
      const b = Lg.pts[k]
      const len = dist3(g, a, b)
      segs.push({ a, b, l0: acc, len, leg: li, t1: legT(Lg, acc + len), tm: legT(Lg, acc + len / 2) })
      acc += len
      if (k < Lg.pts.length - 1) mids.push({ p: b, leg: li, t: legT(Lg, acc) })
    }
  })
  const last = Math.max(...arr.filter(Number.isFinite))
  const run = last - arr[0]
  const W0 = last + 450
  const D0 = W0 + run / WAVE + HOLD
  const CL = D0 + run / FADE + 600
  return { at, arr, legs, segs, mids, W0, D0, CL }
}

const legDone = (Lg: Leg, c: number) => Lg.len * ease(clamp((c - Lg.st) / Lg.du, 0, 1))

export function Brain({
  active,
  shown,
  still,
  cmd,
  go,
  onDone,
  idle = false,
  typed = '',
}: {
  active: boolean
  shown: boolean
  still: boolean
  /** The command whose way is shown. */
  cmd: number
  /** The command is sent: the agent runs its way once, then `onDone`. */
  go: boolean
  onDone: () => void
  /** The visitor has the bar: the agent keeps walking, calmly, through what their task names. */
  idle?: boolean
  /** What the visitor has typed so far. */
  typed?: string
}) {
  // while the visitor writes, the way follows their words; with none yet, the commands' ways take turns
  const [lap, setLap] = useState(0)
  const own = idle ? wayOf(typed) : null
  const stops = idle ? (own ?? COMMANDS[lap % COMMANDS.length].way) : COMMANDS[cmd].way
  const key = stops.join('|')
  // the brain is built once (some tens of milliseconds): while the page is idle, or at once when it is wanted
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready) return
    if (shown || still) {
      setReady(true)
      return
    }
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 4000 })
      return () => w.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(() => setReady(true), 1500)
    return () => window.clearTimeout(id)
  }, [ready, shown, still])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const P = useMemo(() => (ready ? plan(stops) : null), [key, ready])

  const wrap = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const nodeEls = useRef<(HTMLDivElement | null)[]>([])
  /** What the drawing loop reads: the current way and its clock, and what to do when it ends. */
  const walk = useRef<{ P: Plan; t0: number; run: boolean; fixed: boolean; fin: boolean } | null>(null)
  const ends = useRef({ onDone, idle })
  ends.current = { onDone, idle }
  const redraw = useRef<() => void>(() => {})
  /** The pause between two ways while the visitor writes. */
  const rest = useRef(0)

  // the way: starts when the command is sent (or the visitor writes); a fixed picture without motion
  useEffect(() => {
    window.clearTimeout(rest.current)
    if (!P) walk.current = null
    else if (still) walk.current = { P, t0: 0, run: false, fixed: true, fin: true }
    else if (!shown || !active || !(go || idle)) walk.current = null
    else walk.current = { P, t0: performance.now(), run: true, fixed: false, fin: false }
    redraw.current()
    return () => window.clearTimeout(rest.current)
  }, [P, go, idle, lap, active, shown, still])

  // the drawing: one canvas, one loop while the block is on screen
  useEffect(() => {
    const box = wrap.current
    const canvas = cvs.current
    if (!box || !canvas || !P) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const g = brain3d()
    const N = g.p.length / 3
    // the gyri: short runs of points; each run is drawn at the depth of its middle
    const NL = g.lines.length / 3
    const NR = g.runs.length - 1
    const lx = new Float32Array(NL)
    const ly = new Float32Array(NL)
    const ld = new Float32Array(NL)
    // the body: its own points (dense by the rim — a round outline at every turn); its outline — in every
    // direction from the middle, the farthest of them
    const NBP = g.body.length / 3
    const bx = new Float32Array(NBP)
    const by = new Float32Array(NBP)
    const bd = new Float32Array(NBP)
    const NBIN = 120
    const bR = new Float32Array(NBIN)
    const bI = new Int32Array(NBIN)
    const rdel = new Float32Array(NR)
    for (let r = 0; r < NR; r++) {
      const m = (g.runs[r] + g.runs[r + 1]) >> 1
      rdel[r] = 250 + ((g.lines[m * 3] - g.x0) / (g.x1 - g.x0)) * 1000 + hash(r + 7) * 250
    }
    // the runs are drawn in a few steps of brightness: one stroke per step, not one per run
    const NB = 20
    const cnt = new Int32Array(NB + 1)
    const bk = new Int16Array(NR)
    const order = new Int32Array(NR)
    const sx = new Float32Array(N)
    const sy = new Float32Array(N)
    const sd = new Float32Array(N) // depth: 0 far … 1 near
    const ss = new Float32Array(N) // perspective scale
    // when each point and connection arrives (the brain draws itself from the back of the head to the front)
    const delay = new Float32Array(N)
    for (let n = 0; n < N; n++) delay[n] = 200 + ((g.p[n * 3] - g.x0) / (g.x1 - g.x0)) * 900 + hash(n + 99) * 150
    const labW = NODES.map(() => 0)
    // a name keeps its side (under its tool or above it) while it shows; when it goes, it still takes room for a while
    const labUp = NODES.map(() => false)
    const labOn = NODES.map(() => false)
    const labOff = NODES.map(() => -1e9)

    let W = 0
    let H = 0
    let M = 0 // the canvas reaches past the box on every side: halos and ripples are not cut
    let K = 1 // brain units → px
    let ox = 0
    let oy = 0
    let phone = false
    let light = false // one column: the brain lies on the block's light
    let dpr = 1
    let lwG = 1 // the width of the gyri's lines
    let lwW = 1 // and of the way
    let focus = 0 // 1 while the agent works
    let raf = 0
    let born = 0
    let wayCount = -1
    const lean = { x: 0, y: 0, tx: 0, ty: 0 }

    const project = (yaw: number, pitch: number) => {
      const cy = Math.cos(yaw)
      const sy_ = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      for (let n = 0; n < N; n++) {
        const X = g.p[n * 3]
        const Y = g.p[n * 3 + 1]
        const Z = g.p[n * 3 + 2]
        const x1 = X * cy - Z * sy_
        const z1 = X * sy_ + Z * cy
        const y2 = Y * cp - z1 * sp
        const z2 = Y * sp + z1 * cp
        const s = CAM / (CAM - z2)
        ss[n] = s
        sx[n] = ox + x1 * s * K
        sy[n] = oy - y2 * s * K
        sd[n] = clamp((z2 + 240) / 480, 0, 1)
      }
      const flat = (src: Float32Array, n0: number, X_: Float32Array, Y_: Float32Array, D_: Float32Array) => {
        for (let n = 0; n < n0; n++) {
          const X = src[n * 3]
          const Y = src[n * 3 + 1]
          const Z = src[n * 3 + 2]
          const x1 = X * cy - Z * sy_
          const z1 = X * sy_ + Z * cy
          const y2 = Y * cp - z1 * sp
          const z2 = Y * sp + z1 * cp
          const s = CAM / (CAM - z2)
          X_[n] = ox + x1 * s * K
          Y_[n] = oy - y2 * s * K
          D_[n] = clamp((z2 + 240) / 480, 0, 1)
        }
      }
      flat(g.lines, NL, lx, ly, ld)
      flat(g.body, NBP, bx, by, bd)
    }

    /** The gyri: every run at the brightness of its depth, a few strokes in all; `top` — the brightest step. */
    const gyriLines = (alpha: (r: number, d: number) => number, top: number) => {
      cnt.fill(0)
      for (let r = 0; r < NR; r++) {
        const m = (g.runs[r] + g.runs[r + 1]) >> 1
        const a = alpha(r, ld[m])
        const b = a < top / NB / 2 ? -1 : Math.min(NB, Math.round((a / top) * NB))
        bk[r] = b
        if (b >= 0) cnt[b]++
      }
      let acc = 0
      for (let b = 0; b <= NB; b++) {
        const c0 = cnt[b]
        cnt[b] = acc
        acc += c0
      }
      for (let r = 0; r < NR; r++) if (bk[r] >= 0) order[cnt[bk[r]]++] = r
      let i = 0
      for (let b = 0; b <= NB; b++) {
        const end = cnt[b]
        if (i >= end) continue
        const f = b / NB
        ctx.strokeStyle = `rgba(${GREY}, ${(f * top).toFixed(3)})`
        // the near lines a little thicker than the far ones
        ctx.lineWidth = (0.5 + 0.55 * f) * lwG
        ctx.beginPath()
        for (; i < end; i++) {
          const r = order[i]
          const p0 = g.runs[r]
          ctx.moveTo(lx[p0], ly[p0])
          for (let q = p0 + 1; q < g.runs[r + 1]; q++) ctx.lineTo(lx[q], ly[q])
        }
        ctx.stroke()
      }
    }

    // size: the canvas follows the box (and the zoom the block is drawn at), sharp on dense screens
    const size = () => {
      const r = box.getBoundingClientRect()
      W = box.offsetWidth
      H = box.offsetHeight
      if (!W || !H) return
      const zoom = r.width / W || 1
      phone = window.matchMedia?.('(max-width: 767px)').matches ?? false
      light = window.matchMedia?.('(max-width: 860px)').matches ?? false
      M = Math.round(Math.max(28, W * 0.06))
      dpr = Math.min(2, (window.devicePixelRatio || 1) * zoom)
      canvas.width = Math.round((W + 2 * M) * dpr)
      canvas.height = Math.round((H + 2 * M) * dpr)
      canvas.style.width = `${W + 2 * M}px`
      canvas.style.height = `${H + 2 * M}px`
      canvas.style.left = `${-M}px`
      canvas.style.top = `${-M}px`
      // fit: the brain stays inside the box at every turn it can take
      ox = 0
      oy = 0
      K = 1
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const dy of [-SWAY - LEAN, 0, SWAY + LEAN])
        for (const dp of [-LEAN * 0.5, LEAN * 0.5]) {
          project(YAW + dy, PITCH + dp)
          for (let n = 0; n < N; n++) {
            x0 = Math.min(x0, sx[n])
            x1 = Math.max(x1, sx[n])
            y0 = Math.min(y0, sy[n])
            y1 = Math.max(y1, sy[n])
          }
        }
      K = Math.min((W * 0.96) / (x1 - x0), (H * 0.9) / (y1 - y0))
      project(YAW, PITCH)
      let bx0 = Infinity
      let bx1 = -Infinity
      let by0 = Infinity
      let by1 = -Infinity
      for (let n = 0; n < N; n++) {
        bx0 = Math.min(bx0, sx[n])
        bx1 = Math.max(bx1, sx[n])
        by0 = Math.min(by0, sy[n])
        by1 = Math.max(by1, sy[n])
      }
      ox = M + W / 2 - (bx0 + bx1) / 2
      oy = M + H / 2 - (by0 + by1) / 2
      nodeEls.current.forEach((el, i) => {
        const lab = el?.querySelector<HTMLElement>('.cb-lab')
        labW[i] = lab ? lab.offsetWidth : 0
      })
    }

    const R0 = () => (phone ? 11 : clamp(K * 12.5, 12, 17))

    const draw = (now: number) => {
      if (!W) return
      const wk = walk.current
      const fixed = !!wk?.fixed
      const T = born ? now - born : 1e9
      // the turn
      lean.x += (lean.tx - lean.x) * 0.045
      lean.y += (lean.ty - lean.y) * 0.045
      const yaw = fixed ? YAW : YAW + SWAY * Math.sin((now / SWAY_MS) * 2 * Math.PI) + LEAN * lean.x
      const pitch = fixed ? PITCH : PITCH + 0.035 * Math.sin((now / SWAY_MS) * 2 * Math.PI * 0.7 + 1) + LEAN * 0.5 * lean.y
      project(yaw, pitch)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W + 2 * M, H + 2 * M)
      ctx.lineCap = 'round'
      const lw = phone ? 1.15 : 1
      lwG = phone ? 1.05 : clamp(K, 0.8, 1.5)
      lwW = phone ? 1.05 : clamp(K * 0.95, 0.85, 1.35)
      const arrive = (n: number, len: number) => (fixed ? 1 : clamp((T - delay[n]) / len, 0, 1))

      // the body: the brain as one shape, a shade darker than what lies behind it — on a bright background
      // (one column, where the block's light lies under the brain) the brain stands in front of it. It comes
      // in with the lines, from the back of the head to the front.
      const wave = fixed ? 2 : (T - 250) / 1000
      if (wave > 0) {
        const mx = bx[0]
        const my = by[0]
        bR.fill(0)
        bI.fill(-1)
        for (let j = 1; j < NBP; j++) {
          const dx = bx[j] - mx
          const dy = by[j] - my
          const r2 = dx * dx + dy * dy
          const k = Math.min(NBIN - 1, ((Math.atan2(dy, dx) / 6.2832 + 0.5) * NBIN) | 0)
          if (r2 > bR[k]) {
            bR[k] = r2
            bI[k] = j
          }
        }
        let xb = Infinity
        let xf = -Infinity
        let first = true
        ctx.beginPath()
        for (let k = 0; k < NBIN; k++) {
          const j = bI[k]
          if (j < 0) continue
          if (first) ctx.moveTo(bx[j], by[j])
          else ctx.lineTo(bx[j], by[j])
          first = false
          if (bx[j] < xb) xb = bx[j]
          if (bx[j] > xf) xf = bx[j]
        }
        ctx.closePath()
        const A = light ? 0.42 : 0.3
        if (wave >= 1.5) ctx.fillStyle = `rgba(10, 8, 16, ${A})`
        else {
          const gr = ctx.createLinearGradient(xb, 0, xf, 0)
          gr.addColorStop(clamp(wave - 0.5, 0, 1), `rgba(10, 8, 16, ${(A * Math.min(1, wave / 0.5)).toFixed(3)})`)
          gr.addColorStop(clamp(wave, 0, 1), 'rgba(10, 8, 16, 0)')
          ctx.fillStyle = gr
        }
        ctx.fill()
      }
      // the connections: fine, grey, fainter towards the back
      for (let i = 0; i < g.e.length; i += 2) {
        const a = g.e[i]
        const b = g.e[i + 1]
        const al = Math.min(arrive(a, 700), arrive(b, 700))
        if (al <= 0) continue
        const d = (sd[a] + sd[b]) / 2
        ctx.strokeStyle = `rgba(${GREY_DIM}, ${((0.006 + 0.2 * d ** 3) * al).toFixed(3)})`
        ctx.lineWidth = (0.4 + 0.6 * d * d) * lw
        ctx.beginPath()
        ctx.moveTo(sx[a], sy[a])
        ctx.lineTo(sx[b], sy[b])
        ctx.stroke()
      }
      // the surface: the outlines of the gyri — what makes the volume read as a brain
      ctx.lineJoin = 'round'
      // while the agent works, the brain steps back a little: its way reads first
      let ft = 0
      if (wk?.fixed) ft = 1
      else if (wk?.run) {
        const cc = now - wk.t0 - LEAD
        ft = cc >= 0 && cc < wk.P.D0 ? 1 : 0
      }
      focus = fixed ? ft : focus + (ft - focus) * 0.04
      const dim = 1 - 0.3 * focus
      const gTop = light ? 0.78 : 0.62
      gyriLines((r, d) => (0.03 + (gTop - 0.03) * d ** 2.6) * dim * (fixed ? 1 : clamp((T - rdel[r]) / 800, 0, 1)), gTop)
      // the points: small, sharp, the near ones larger; a slow shimmer
      for (let n = 0; n < N; n++) {
        if (n === g.core) continue
        const al = arrive(n, 450)
        if (al <= 0) continue
        const d = sd[n]
        const tw = fixed ? 1 : 0.86 + 0.14 * Math.sin(now / (1300 + hash(n) * 900) + n * 2.1)
        ctx.fillStyle = `rgba(${GREY}, ${((0.05 + 0.75 * d * d) * al * tw * (1 - 0.3 * focus)).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(sx[n], sy[n], g.size[n] * (0.4 + 1.15 * d * d) * lw, 0, 6.2832)
        ctx.fill()
      }

      // the way
      let c = -1
      let wc = -1e9
      let dc = -1e9
      const Pw = wk?.P
      if (wk && Pw) {
        if (wk.fixed) c = Pw.W0 - 1
        else {
          c = now - wk.t0 - LEAD
          if (c < 0) c = -1
          wc = c > Pw.W0 ? Pw.arr[0] + (c - Pw.W0) * WAVE : -1e9
          dc = c > Pw.D0 ? Pw.arr[0] + (c - Pw.D0) * FADE : -1e9
          if (!wk.fin && c >= Pw.CL) {
            wk.fin = true
            if (ends.current.idle) rest.current = window.setTimeout(() => setLap((l) => l + 1), 650)
            else ends.current.onDone()
          }
        }
      }
      let lit = 0
      if (Pw && c >= 0) {
        const pt = (a: number, b: number, f: number): [number, number] => [lerp(sx[a], sx[b], f), lerp(sy[a], sy[b], f)]
        // connections on the way: drawn behind the agent, brighter and thicker as it passes, wiped by the fade
        for (const e of Pw.segs) {
          const Lg = Pw.legs[e.leg]
          const p = clamp((legDone(Lg, c) - e.l0) / e.len, 0, 1)
          const q = clamp((legDone(Lg, dc) - e.l0) / e.len, 0, 1)
          if (p - q < 0.004) continue
          lit++
          const heat = c < e.t1 ? 1 : Math.exp(-(c - e.t1) / 700)
          const w = Math.exp(-(((wc - e.tm) / 380) ** 2))
          const d = (sd[e.a] + sd[e.b]) / 2
          const cw = (1.5 + 1.8 * heat + 1.4 * w) * (0.7 + 0.4 * d) * lwW
          const A = pt(e.a, e.b, q)
          const B = pt(e.a, e.b, p)
          ctx.strokeStyle = `rgba(${Lg.col}, ${((0.1 + 0.24 * heat + 0.3 * w) * (0.55 + 0.45 * d)).toFixed(3)})`
          ctx.lineWidth = cw * 3.6
          ctx.beginPath()
          ctx.moveTo(A[0], A[1])
          ctx.lineTo(B[0], B[1])
          ctx.stroke()
          ctx.strokeStyle = `rgba(${Lg.col}, ${((0.78 + 0.22 * Math.max(heat, w)) * (0.62 + 0.38 * d)).toFixed(3)})`
          ctx.lineWidth = cw
          ctx.beginPath()
          ctx.moveTo(A[0], A[1])
          ctx.lineTo(B[0], B[1])
          ctx.stroke()
        }
        // points on the way flash as the agent passes and stay brighter than the rest
        for (const m of Pw.mids) {
          const k = c - m.t
          if (k < 0 || dc >= m.t) continue
          const s = k < 140 ? k / 140 : Math.exp(-(k - 140) / 420)
          const w = Math.exp(-(((wc - m.t) / 380) ** 2))
          const col = Pw.legs[m.leg].col
          const d = sd[m.p]
          const hr = (5 + 8 * s + 5 * w) * (0.7 + 0.4 * d) * lw
          const gr = ctx.createRadialGradient(sx[m.p], sy[m.p], 0, sx[m.p], sy[m.p], hr)
          gr.addColorStop(0, `rgba(255, 255, 255, ${(0.18 + 0.4 * s + 0.3 * w).toFixed(3)})`)
          gr.addColorStop(0.4, `rgba(${col}, ${(0.12 + 0.3 * s + 0.25 * w).toFixed(3)})`)
          gr.addColorStop(1, `rgba(${col}, 0)`)
          ctx.fillStyle = gr
          ctx.beginPath()
          ctx.arc(sx[m.p], sy[m.p], hr, 0, 6.2832)
          ctx.fill()
          ctx.fillStyle = `rgba(${col}, 0.95)`
          ctx.beginPath()
          ctx.arc(sx[m.p], sy[m.p], (g.size[m.p] * 1.3 + 1.8 * s + 0.9 * w) * (0.7 + 0.45 * d) * lw, 0, 6.2832)
          ctx.fill()
        }
      }
      if (lit !== wayCount) {
        wayCount = lit
        box.dataset.way = String(lit)
      }

      // the tools: none at rest. A tool appears only when the agent reaches it on this way (a ripple, the
      // icon, the name for a moment) and is gone again as the way fades out.
      const R = R0()
      const named: { i: number; x: number; y: number; r: number }[] = []
      // the tools on screen now (their discs), and where they are — for the names
      const discs: [number, number, number, number, number][] = []
      NODES.forEach((_, i) => {
        const el = nodeEls.current[i]
        if (!el) return
        const at = Pw ? Pw.at[i] : nodePoints(g)[i]
        const x = sx[at]
        const y = sy[at]
        const col = i === 0 ? VIOLET : GREY
        const k = Pw ? c - Pw.arr[i] : -1
        const on = Pw && c >= 0 && k >= 0
        const z = on && dc > -1e8 ? clamp((dc - Pw!.arr[i]) / (420 * FADE), 0, 1) ** 2 : 0
        if (!on || z >= 1) {
          if (el.style.opacity !== '0') el.style.opacity = '0'
          el.classList.remove('is-on', 'is-named')
          return
        }
        const w = Math.exp(-(((wc - Pw!.arr[i]) / 420) ** 2))
        const dep = 0.86 + 0.2 * sd[at]
        const s = (fixed ? 1 : backOut(clamp(k / 560, 0, 1))) * (1 + 0.16 * w) * (1 - z)
        // ripple, halo, disc
        const rp = fixed ? 1 : clamp(k / 950, 0, 1)
        if (rp < 1) {
          ctx.strokeStyle = `rgba(${col}, ${(0.75 * (1 - rp)).toFixed(3)})`
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(x, y, (R + 24 * out3(rp)) * dep, 0, 6.2832)
          ctx.stroke()
        }
        const ha = (0.13 + 0.04 * Math.sin(now / 650 + i) + 0.26 * w) * (1 - z)
        const hr = ((R + 7) * Math.min(1, s) + 4 * w) * dep
        if (hr > 0.5) {
          const gr = ctx.createRadialGradient(x, y, R * 0.6 * dep, x, y, hr + 6)
          gr.addColorStop(0, `rgba(${col}, ${ha.toFixed(3)})`)
          gr.addColorStop(1, `rgba(${col}, 0)`)
          ctx.fillStyle = gr
          ctx.beginPath()
          ctx.arc(x, y, hr + 6, 0, 6.2832)
          ctx.fill()
        }
        const dr = R * s * dep
        discs.push([x - M, y - M, Math.max(dr, R * dep * 0.6), i, R * dep])
        if (dr > 0.5) {
          ctx.fillStyle = '#100d18'
          ctx.strokeStyle = `rgba(${i === 0 ? VIOLET : GREY}, ${(0.95 - 0.5 * z).toFixed(3)})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(x, y, dr, 0, 6.2832)
          ctx.fill()
          ctx.stroke()
        }
        // the icon and the name live in the page (sharp text), placed over the disc
        const si = fixed ? 1 : backOut(clamp((k - 150) / 440, 0, 1))
        const io = fixed ? 1 : clamp((k - 150) / 220, 0, 1) * (1 - z)
        el.style.opacity = '1'
        el.style.transform = `translate3d(${(x - M).toFixed(1)}px, ${(y - M).toFixed(1)}px, 0)`
        el.style.setProperty('--is', Math.max(0.001, si * dep * (1 + 0.12 * w) * (1 - z)).toFixed(3))
        el.style.setProperty('--io', io.toFixed(2))
        el.style.setProperty('--r', `${(R * dep).toFixed(1)}px`)
        el.classList.toggle('is-on', s > 0.5)
        const isNamed = !fixed && k > 80 && k < (i === 0 ? 1800 : 2000)
        if (isNamed) named.push({ i, x: x - M, y: y - M, r: R * dep })
        else el.classList.remove('is-named')
      })
      NODES.forEach((_, i) => {
        if (labOn[i] && !named.some((nm) => nm.i === i)) {
          labOn[i] = false
          labOff[i] = now
        }
      })
      // names: under their tool, or above it if there they would cover another name or tool (the side is
      // chosen once, when the name shows, and kept); at the edges they align inwards
      const lh = phone ? 15 : 14
      const boxOf = (i: number, x: number, y: number, r: number, up: boolean): [number, number, number, number, number] => {
        const half = (labW[i] || 80) / 2
        const shift = x - half < -M * 0.6 ? -M * 0.6 - (x - half) : x + half > W + M * 0.6 ? W + M * 0.6 - (x + half) : 0
        const top = up ? y - r - 7 - lh : y + r + 7
        return [x + shift - half - 4, top - 2, x + shift + half + 4, top + lh + 2, shift]
      }
      const boxes: [number, number, number, number][] = []
      // names that are going still take their room for a moment
      discs.forEach(([x, y, , i, r]) => {
        if (!labOn[i] && now - labOff[i] < 900) {
          const q = boxOf(i, x, y, r, labUp[i])
          boxes.push([q[0], q[1], q[2], q[3]])
        }
      })
      const cover = (q: number[], i: number) => {
        let a = 0
        for (const [l, t, r, b] of boxes) a += Math.max(0, Math.min(q[2], r) - Math.max(q[0], l)) * Math.max(0, Math.min(q[3], b) - Math.max(q[1], t))
        for (const [x, y, r, j] of discs) {
          if (j === i) continue
          a += Math.max(0, Math.min(q[2], x + r) - Math.max(q[0], x - r)) * Math.max(0, Math.min(q[3], y + r) - Math.max(q[1], y - r))
        }
        return a
      }
      named
        .sort((a, b) => (Pw ? Pw.arr[a.i] - Pw.arr[b.i] : 0))
        .forEach((nm) => {
          const el = nodeEls.current[nm.i]!
          if (!labOn[nm.i]) {
            const dn = cover(boxOf(nm.i, nm.x, nm.y, nm.r, false), nm.i)
            labUp[nm.i] = dn > 0 && cover(boxOf(nm.i, nm.x, nm.y, nm.r, true), nm.i) < dn
            labOn[nm.i] = true
          }
          const q = boxOf(nm.i, nm.x, nm.y, nm.r, labUp[nm.i])
          boxes.push([q[0], q[1], q[2], q[3]])
          el.style.setProperty('--lx', `${q[4].toFixed(1)}px`)
          el.classList.toggle('is-up', labUp[nm.i])
          el.classList.add('is-named')
        })

      // the agent: one bright point on each way, and the spark of the wave
      if (Pw && c >= 0) {
        for (const Lg of Pw.legs) {
          let tt = -1
          let sc = 1
          if (c >= Lg.st && c <= Lg.st + Lg.du) tt = c
          else if (wc >= Lg.st && wc <= Lg.st + Lg.du) {
            tt = wc
            sc = 0.75
          }
          if (tt < 0) continue
          const u = (tt - Lg.st) / Lg.du
          let l = legDone(Lg, tt)
          let hx = sx[Lg.pts[0]]
          let hy = sy[Lg.pts[0]]
          for (let k = 1; k < Lg.pts.length; k++) {
            const a = Lg.pts[k - 1]
            const b = Lg.pts[k]
            const sl = dist3(g, a, b)
            if (l <= sl || k === Lg.pts.length - 1) {
              const f = clamp(l / sl, 0, 1)
              hx = lerp(sx[a], sx[b], f)
              hy = lerp(sy[a], sy[b], f)
              break
            }
            l -= sl
          }
          const s = Math.min(1, Math.min(u, 1 - u) * 8)
          const r = 11 * (0.6 + 0.4 * s) * sc * lw
          const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, r)
          gr.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * s).toFixed(3)})`)
          gr.addColorStop(0.35, `rgba(${VIOLET}, ${(0.55 * s).toFixed(3)})`)
          gr.addColorStop(1, `rgba(${VIOLET_DEEP}, 0)`)
          ctx.fillStyle = gr
          ctx.beginPath()
          ctx.arc(hx, hy, r, 0, 6.2832)
          ctx.fill()
          ctx.fillStyle = `rgba(255, 255, 255, ${s.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(hx, hy, 3 * sc * lw, 0, 6.2832)
          ctx.fill()
        }
      }
    }

    const loop = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    redraw.current = () => {
      if (!raf && shown) draw(performance.now())
    }

    size()
    const ro = new ResizeObserver(() => {
      size()
      redraw.current()
    })
    ro.observe(box)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = box.getBoundingClientRect()
      lean.tx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5), -1, 1)
      lean.ty = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5), -1, 1)
    }

    if (!shown) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      nodeEls.current.forEach((el) => el && (el.style.opacity = '0'))
    } else if (still) {
      born = 0
      walk.current = { P, t0: 0, run: false, fixed: true, fin: true }
      draw(performance.now())
    } else {
      born = performance.now()
      if (active) {
        window.addEventListener('pointermove', onMove, { passive: true })
        raf = requestAnimationFrame(loop)
      } else draw(born)
    }
    return () => {
      stop()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      redraw.current = () => {}
    }
    // the way itself is read from `walk` each frame; P is only the still picture's way
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, shown, still, ready])

  return (
    <div
      ref={wrap}
      className="cb"
      role="img"
      aria-label={L(
        `Your business context: ${TOOLS.map((t) => t.label).join(', ')}. For “${COMMANDS[cmd].text()}” the AI Superagent goes through ${COMMANDS[cmd].way.join(', ')}.`,
        `Контекст вашего бизнеса: ${TOOLS.map((t) => t.label).join(', ')}. Для задачи «${COMMANDS[cmd].text()}» ИИ-суперагент проходит через ${COMMANDS[cmd].way.join(', ')}.`,
      )}
    >
      <canvas ref={cvs} className="cb-c" aria-hidden="true" />
      <div className="cb-ns" aria-hidden="true">
        {NODES.map((n, i) => {
          const Icon = n.icon
          return (
            <div
              key={n.label}
              ref={(el) => {
                nodeEls.current[i] = el
              }}
              className={`cb-n${i === 0 ? ' cb-n--core' : ''}`}
            >
              <span className="cb-i">
                <Icon strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="cb-lab">{i === 0 ? coreName() : n.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
