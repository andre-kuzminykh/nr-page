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
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { L } from '../../i18n/lang'
import { brain3d, CX, CY, nearest, route, X0, X1 } from './brain3d'

/*
 * The shared context as a brain: a graph of points and connections — the old side picture, front to the
 * right, now a volume (brain3d.ts): two hemispheres meeting along the outline, each a dome of points.
 * The brain turns slowly to and fro and leans a little towards the pointer; near points and connections
 * are larger and brighter, far ones smaller and dimmer, so the turn shows the depth. Colour by place, as
 * before: violet through most of the brain, pink, orange at the front.
 *
 * The tools are nodes in it, on both hemispheres — near ones larger, far ones smaller. The AI Superagent
 * sits between the hemispheres and runs strictly along the connections through the tools of the task:
 * the connections on its way light up and thicken, the points around it catch its light, each tool swells
 * as it arrives and shows its icon, its name appears and fades. Then a fast wave runs the whole way again,
 * the way fades out the way it came, and the next task comes.
 *
 * Drawn on a canvas (the brain, the way, the tools' discs); the tools' icons and names are elements over it.
 */

const BR = brain3d()
const NP = BR.x.length

interface ToolNode {
  /**
   * Where the tool sits on the side picture (near its place on the old one); it takes the nearest point of its
   * hemisphere. Picked so that no two tools meet in any turn of the brain (tools of one way — whose names can
   * show together — stay further apart) and every way goes through both hemispheres.
   */
  at: [number, number]
  /** 1 — the near hemisphere, -1 — the far one */
  side: 1 | -1
  icon: LucideIcon
  label: string
}

/** The Superagent sits between the hemispheres; the tools on both. */
const CORE = { icon: BrainCircuit, label: 'AI Superagent' }
/** The core's name on screen, in the page's language (the ways find it by `label`). */
const coreName = () => L('AI Superagent', 'ИИ-суперагент')
const TOOLS: ToolNode[] = [
  // conversations and time — along the top, on the far hemisphere (the turn from above shows its top behind the near one)
  { at: [218.7, 125.3], side: -1, icon: Mail, label: 'Gmail' },
  { at: [112.9, 123.8], side: -1, icon: CalendarDays, label: 'Calendar' },
  { at: [227.5, 75.3], side: -1, icon: Video, label: 'Meet' },
  { at: [345.7, 68], side: -1, icon: Hash, label: 'Slack' },
  { at: [456.6, 96.3], side: -1, icon: Send, label: 'Telegram' },
  { at: [515.7, 144.8], side: -1, icon: MessageCircle, label: 'WhatsApp' },
  // knowledge and data — along the bottom, on the near hemisphere
  { at: [179.4, 257.9], side: 1, icon: HardDrive, label: 'Drive' },
  { at: [126.7, 235.2], side: 1, icon: FileText, label: 'Docs' },
  { at: [183.5, 309.9], side: 1, icon: Sheet, label: 'Sheets' },
  { at: [347.6, 292.8], side: 1, icon: Database, label: 'Apollo' },
  { at: [461.2, 261.8], side: 1, icon: GitBranch, label: 'Code' },
  { at: [546.3, 194], side: 1, icon: Plug, label: 'APIs' },
]
const NODES: { icon: LucideIcon; label: string }[] = [CORE, ...TOOLS]
/** The point each node sits on. */
const NV: number[] = (() => {
  const taken = new Set([BR.core])
  return [BR.core, ...TOOLS.map((t) => {
    const v = nearest(BR, t.at[0], t.at[1], t.side, taken)
    taken.add(v)
    return v
  })]
})()
/** A way goes round the other tools, not through them. */
const TOOL_PTS = new Set(NV)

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

/* the walk: the same pace as before (the ways are a little longer in the volume, so the agent a little faster) */
const POP = 200
const GAP = 260
const SPEED = 0.44 // model units per ms along the connections
const WAVE = 3.4
const FADE = 3
const HOLD = 700
const LEAD = 250

/* the turn: a side view from a little above, swaying slowly to and fro; the pointer leans it a little */
const SWAY = 0.24
const SWAY_MS = 17000
const PITCH = 0.2
const LEAN = 0.1
/** Camera distance, model units: enough perspective to read as depth, not as a fisheye. */
const CAM = 1100

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
const out3 = (u: number) => 1 - (1 - u) ** 3
const backOut = (t: number) => {
  const u = t - 1
  return 1 + 2.70158 * u * u * u + 1.70158 * u * u
}
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Colour by place, left to right: violet through most of the brain, then pink, and orange only near
 * its front. [position 0–1, colour, light colour]
 */
const RAMP: [number, number[], number[]][] = [
  [0, [138, 92, 255], [188, 160, 255]],
  [0.5, [160, 113, 255], [200, 174, 255]],
  [0.74, [220, 96, 216], [238, 162, 232]],
  [0.92, [255, 138, 51], [255, 179, 122]],
]
/** "r, g, b" of the colour (or the light colour) at a place */
function hue(x: number, light = false) {
  const u = clamp((x - X0) / (X1 - X0), 0, 1)
  let k = 0
  while (k < RAMP.length - 2 && u > RAMP[k + 1][0]) k++
  const [u0, a0, l0] = RAMP[k]
  const [u1, a1, l1] = RAMP[k + 1]
  const t = clamp((u - u0) / (u1 - u0), 0, 1)
  const a = light ? l0 : a0
  const b = light ? l1 : a1
  return a.map((v, i) => Math.round(lerp(v, b[i], t))).join(', ')
}

const dist3 = (a: number, b: number) => Math.hypot(BR.x[b] - BR.x[a], BR.y[b] - BR.y[a], BR.z[b] - BR.z[a])

interface Leg {
  from: number
  to: number
  pts: number[]
  len: number
  st: number
  du: number
}

/** The way of one command: the arrival time at each tool (Infinity: not on this way), its legs and timeline. */
function plan(stops: string[]) {
  const way = [0, ...stops.map((label) => NODES.findIndex((n) => n.label === label)).filter((i) => i > 0)]
  const arr: number[] = new Array(NODES.length).fill(Infinity)
  arr[0] = POP
  const legs: Leg[] = []
  for (let k = 1; k < way.length; k++) {
    const a = way[k - 1]
    const b = way[k]
    const pts = route(BR, NV[a], NV[b], TOOL_PTS)
    let len = 0
    for (let j = 1; j < pts.length; j++) len += dist3(pts[j - 1], pts[j])
    const du = Math.max(600, len / SPEED)
    const st = arr[a] + GAP
    legs.push({ from: a, to: b, pts, len, st, du })
    arr[b] = st + du
  }
  const segs: { a: number; b: number; l0: number; len: number; leg: number; t1: number; tm: number; col: string; colW: string }[] = []
  const mids: { p: number; l: number; leg: number; t: number; col: string }[] = []
  const legT = (L: Leg, l: number) => {
    const f = clamp(l / L.len, 0, 1)
    let lo = 0
    let hi = 1
    for (let q = 0; q < 24; q++) {
      const m = (lo + hi) / 2
      if (ease(m) < f) lo = m
      else hi = m
    }
    return L.st + ((lo + hi) / 2) * L.du
  }
  legs.forEach((L, li) => {
    let acc = 0
    for (let k = 1; k < L.pts.length; k++) {
      const a = L.pts[k - 1]
      const b = L.pts[k]
      const len = dist3(a, b)
      const col = hue((BR.x[a] + BR.x[b]) / 2, true)
      const colW = col
        .split(', ')
        .map((v) => Math.round((+v + 255) / 2))
        .join(', ')
      segs.push({ a, b, l0: acc, len, leg: li, t1: legT(L, acc + len), tm: legT(L, acc + len / 2), col, colW })
      acc += len
      if (k < L.pts.length - 1) mids.push({ p: b, l: acc, leg: li, t: legT(L, acc), col: hue(BR.x[b]) })
    }
  })
  const last = Math.max(...arr.filter(Number.isFinite))
  const run = last - arr[0]
  const W0 = last + 450
  const D0 = W0 + run / WAVE + HOLD
  const CL = D0 + run / FADE + 600
  return { arr, legs, segs, mids, W0, D0, CL }
}
type Plan = ReturnType<typeof plan>

const legDone = (L: Leg, c: number) => L.len * ease(clamp((c - L.st) / L.du, 0, 1))
/** Where along a leg the agent is: the segment and the share of it. */
function legAt(L: Leg, l: number): [number, number, number] {
  for (let k = 1; k < L.pts.length; k++) {
    const s = dist3(L.pts[k - 1], L.pts[k])
    if (l <= s || k === L.pts.length - 1) return [L.pts[k - 1], L.pts[k], clamp(l / s, 0, 1)]
    l -= s
  }
  return [L.pts[0], L.pts[0], 0]
}

/* the brain's points and connections: when each arrives (a wave from the back of the head to the front) */
const PT_D = Array.from({ length: NP }, (_, n) => 0.28 + ((BR.x[n] - X0) / (X1 - X0)) * 0.9 + rnd(n + 99) * 0.15 + (BR.side[n] < 0 ? 0.12 : 0))
const ED_D = Array.from({ length: BR.e.length / 2 }, (_, k) => {
  const a = BR.e[2 * k]
  const b = BR.e[2 * k + 1]
  return 0.2 + ((Math.min(BR.x[a], BR.x[b]) - X0) / (X1 - X0)) * 0.9 + rnd(k * 2) * 0.15 + (BR.side[a] < 0 || BR.side[b] < 0 ? 0.12 : 0)
})
const ARRIVED = Math.max(...PT_D, ...ED_D) + 0.6
/** Each point twinkles at its own pace. */
const TW = Array.from({ length: NP }, (_, n) => [2600 + rnd(n + 7) * 1600, rnd(n + 3) * 6.28])
/** Connections in colour bands, so the brain is drawn in a few strokes. */
const NB = 9
const ED_B = Array.from({ length: BR.e.length / 2 }, (_, k) => {
  const u = clamp(((BR.x[BR.e[2 * k]] + BR.x[BR.e[2 * k + 1]]) / 2 - X0) / (X1 - X0), 0, 1)
  return Math.min(NB - 1, Math.floor(u * NB))
})
const PT_B = Array.from({ length: NP }, (_, n) => Math.min(NB - 1, Math.floor(clamp((BR.x[n] - X0) / (X1 - X0), 0, 1) * NB)))
const BAND = Array.from({ length: NB }, (_, b) => hue(X0 + ((b + 0.5) / NB) * (X1 - X0)))
/** Depth in steps: far → near. */
const ND = 6

/** A soft dot of a colour band, drawn once: the far points, out of focus. */
function softDot(rgb: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  if (!g) return c
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  r.addColorStop(0, `rgba(${rgb}, 1)`)
  r.addColorStop(0.35, `rgba(${rgb}, 0.6)`)
  r.addColorStop(1, `rgba(${rgb}, 0)`)
  g.fillStyle = r
  g.fillRect(0, 0, 32, 32)
  return c
}

/** A soft light, drawn once: white in the middle, lavender, fading to orange. */
function glowSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')
  if (!g) return c
  const r = g.createRadialGradient(48, 48, 0, 48, 48, 48)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.3, 'rgba(230,184,255,0.85)')
  r.addColorStop(0.65, 'rgba(200,120,240,0.25)')
  r.addColorStop(1, 'rgba(249,115,22,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 96, 96)
  return c
}

type Mode = 'off' | 'go' | 'idle' | 'rest' | 'still'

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
  const P = useMemo(() => plan(stops), [key])
  const done = useRef(onDone)
  done.current = onDone

  const box = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const nodeEls = useRef<(HTMLDivElement | null)[]>([])
  /** What the drawing loop reads: the way, its clock and what to do when it ends. */
  const S = useRef<{
    P: Plan
    t0: number
    mode: Mode
    shown: boolean
    arrive: number
    end: (() => void) | null
    kick: () => void
  }>({ P, t0: 0, mode: 'off', shown, arrive: -1, end: null, kick: () => {} })

  // the way: starts again when the command, the visitor's words or the lap change
  useEffect(() => {
    const s = S.current
    s.P = P
    s.shown = shown
    s.mode = still ? 'still' : !shown || !active || !(go || idle) ? 'off' : idle ? 'idle' : 'go'
    s.t0 = performance.now()
    let rest = 0
    s.end = () => {
      s.end = null
      const was = s.mode
      s.mode = 'rest'
      if (was === 'idle') rest = window.setTimeout(() => setLap((l) => l + 1), 650)
      else if (was === 'go') done.current()
    }
    s.kick()
    return () => {
      window.clearTimeout(rest)
      s.end = null
    }
  }, [P, go, idle, lap, active, shown, still])

  // the brain itself arrives once each time the block is shown
  useEffect(() => {
    const s = S.current
    if (!shown) s.arrive = -1
    else if (active && s.arrive < 0) s.arrive = performance.now()
    s.kick()
  }, [active, shown])

  useEffect(() => {
    const root = box.current
    const canvas = cvs.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !ctx) return
    const s = S.current
    const sprite = glowSprite()
    const soft = BAND.map(softDot)

    // the projected brain: canvas pixels, depth 0 (far) … 1 (near), perspective
    const PX = new Float32Array(NP)
    const PY = new Float32Array(NP)
    const PD = new Float32Array(NP)
    const PF = new Float32Array(NP)
    let W = 0
    let H = 0
    let M = 0
    let dpr = 1
    let k = 1
    let ox = 0
    let oy = 0
    let phone = false
    const project = (yaw: number, pitch: number) => {
      const cyw = Math.cos(yaw)
      const syw = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      for (let i = 0; i < NP; i++) {
        const x = BR.x[i] - CX
        const y = BR.y[i] - CY
        const z = BR.z[i]
        const x1 = x * cyw + z * syw
        const z1 = -x * syw + z * cyw
        const y2 = y * cp + z1 * sp
        const z2 = -y * sp + z1 * cp
        const f = CAM / (CAM - z2)
        PX[i] = ox + x1 * f * k
        PY[i] = oy + y2 * f * k
        PF[i] = f
        PD[i] = clamp((z2 / BR.zMax + 1) / 2, 0, 1)
      }
    }

    // size: the canvas follows the box (and the zoom the block is drawn at), sharp on dense screens, with a margin
    // around it for the light; the brain fits the box at its middle turn
    const labW: number[] = []
    const size = () => {
      const r = root.getBoundingClientRect()
      W = root.offsetWidth
      H = root.offsetHeight
      if (!W || !H) return
      const zoom = r.width / W || 1
      phone = window.matchMedia?.('(max-width: 767px)').matches ?? false
      M = Math.round(Math.max(28, W * 0.07))
      dpr = Math.min(2, (window.devicePixelRatio || 1) * zoom)
      canvas.width = Math.round((W + 2 * M) * dpr)
      canvas.height = Math.round((H + 2 * M) * dpr)
      canvas.style.width = `${W + 2 * M}px`
      canvas.style.height = `${H + 2 * M}px`
      canvas.style.left = `${-M}px`
      canvas.style.top = `${-M}px`
      ox = 0
      oy = 0
      k = 1
      project(0, PITCH)
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (let n = 0; n < NP; n++) {
        x0 = Math.min(x0, PX[n])
        x1 = Math.max(x1, PX[n])
        y0 = Math.min(y0, PY[n])
        y1 = Math.max(y1, PY[n])
      }
      k = Math.min(W / (x1 - x0 + 34), H / (y1 - y0 + 40))
      ox = M + W / 2 - ((x0 + x1) / 2) * k
      oy = M + H / 2 - ((y0 + y1) / 2) * k
      nodeEls.current.forEach((el, i) => {
        labW[i] = el?.querySelector<HTMLElement>('.cb-lab')?.offsetWidth ?? 0
      })
    }

    // the pointer leans the brain a little (a mouse or a pen; not a finger)
    const lean = { x: 0, y: 0, tx: 0, ty: 0 }
    const fine = window.matchMedia?.('(pointer: fine)').matches ?? false
    const onMove = (e: PointerEvent) => {
      if (!fine || e.pointerType === 'touch') return
      const r = root.getBoundingClientRect()
      lean.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.75), -1, 1)
      lean.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.9), -1, 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    // the tools: what was written to each, so only changes reach the page
    const last: Record<string, string>[] = NODES.map(() => ({}))
    const put = (i: number, el: HTMLElement, prop: string, v: string) => {
      if (last[i][prop] === v) return
      last[i][prop] = v
      if (prop.startsWith('--')) el.style.setProperty(prop, v)
      else (el.style as unknown as Record<string, string>)[prop] = v
    }
    let lastWay = -1
    // the names: which side of its tool each shows on, picked when it appears (away from the brain's middle,
    // unless another tool or name is there) and kept while it shows
    const NN = NODES.length
    const nx = new Float32Array(NN)
    const ny = new Float32Array(NN)
    const nr = new Float32Array(NN)
    const vis = new Uint8Array(NN)
    const want = new Uint8Array(NN)
    const named = new Uint8Array(NN)
    /** 0 — below the tool, 1 — above, 2 — to the right, 3 — to the left */
    const side = new Uint8Array(NN)
    const SIDES = ['', 'is-up', 'is-right', 'is-left']
    const labRect = (i: number, at: number): [number, number, number, number] => {
      const lw = labW[i] || 0
      const lh = phone ? 15 : 14
      if (at >= 2) {
        const x0 = at === 2 ? nx[i] + nr[i] + 8 : nx[i] - nr[i] - 8 - lw
        return [x0, ny[i] - lh / 2, x0 + lw, ny[i] + lh / 2]
      }
      const cx = clamp(nx[i], lw / 2 + 2, W - lw / 2 - 2)
      const y0 = at === 1 ? ny[i] - nr[i] - 7 - lh : ny[i] + nr[i] + 7
      return [cx - lw / 2, y0, cx + lw / 2, y0 + lh]
    }
    const overlap = (a: number[], b: number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
    const cost = (i: number, at: number) => {
      const r = labRect(i, at)
      let c = 0
      for (let j = 0; j < NN; j++) {
        if (j === i || !vis[j]) continue
        const d = nr[j] + 4
        c += overlap(r, [nx[j] - d, ny[j] - d, nx[j] + d, ny[j] + d])
        if (named[j]) {
          const q = labRect(j, side[j])
          c += overlap(r, [q[0] - 6, q[1] - 3, q[2] + 6, q[3] + 3])
        }
      }
      return c + 40 * (Math.max(0, -r[1]) + Math.max(0, r[3] - H - 6) + Math.max(0, -r[0]) + Math.max(0, r[2] - W))
    }

    const draw = (now: number) => {
      if (!W) return
      const P = s.P
      const fixed = s.mode === 'still'
      // the way's clock
      let c = -1
      let wc = -1e9
      let dc = -1e9
      if (fixed) c = P.W0 - 1
      else if (s.mode === 'go' || s.mode === 'idle') {
        c = now - s.t0 - LEAD
        if (c < 0) c = -1
        if (c >= P.CL) {
          s.end?.()
          c = -1
        } else {
          if (c > P.W0) wc = P.arr[0] + (c - P.W0) * WAVE
          if (c > P.D0) dc = P.arr[0] + (c - P.D0) * FADE
        }
      }
      // the arrival: 0 before the block is shown … then each point and connection in its turn
      const ta = fixed ? 1e9 : s.arrive < 0 ? -1 : (now - s.arrive) / 1000
      const arriving = ta < ARRIVED
      // the turn: slowly to and fro, a little towards the pointer; as it arrives, the brain turns into place
      lean.x += (lean.tx - lean.x) * 0.04
      lean.y += (lean.ty - lean.y) * 0.04
      const ph = (now / SWAY_MS) * 2 * Math.PI
      const turnIn = fixed ? 0 : -0.5 * (1 - out3(clamp(ta / 2.6, 0, 1)))
      const yaw = fixed ? -0.12 : SWAY * Math.sin(ph) + LEAN * lean.x + turnIn
      const pitch = fixed ? PITCH : PITCH + 0.05 * Math.sin(ph * 0.61 + 1) + LEAN * 0.6 * lean.y - 0.4 * turnIn
      project(yaw, pitch)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W + 2 * M, H + 2 * M)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      // on a phone the brain is small and lies over the block's light: lines and points a little heavier
      const lw = phone ? 1.2 : clamp(k * 0.9, 0.85, 1.45)
      const pw = phone ? 0.95 : clamp(k * 0.85, 0.85, 1.35)

      // the connections: far ones thin and faint, near ones finer and brighter — a few strokes, by colour and depth
      for (let d = 0; d < ND; d++) {
        const f = (d + 0.5) / ND
        ctx.lineWidth = (0.5 + 0.75 * f) * lw
        for (let b = 0; b < NB; b++) {
          let any = false
          for (let e = 0; e < ED_B.length; e++) {
            if (ED_B[e] !== b) continue
            const a = BR.e[2 * e]
            const q = BR.e[2 * e + 1]
            const dd = (PD[a] + PD[q]) / 2
            if (Math.min(ND - 1, (dd * ND) | 0) !== d) continue
            let u = 1
            if (arriving) {
              u = clamp((ta - ED_D[e]) / 0.6, 0, 1)
              if (u <= 0) continue
              u = out3(u)
            }
            if (!any) {
              ctx.beginPath()
              any = true
            }
            // the connection grows from its back end
            const [p0, p1] = BR.x[a] <= BR.x[q] ? [a, q] : [q, a]
            ctx.moveTo(PX[p0], PY[p0])
            ctx.lineTo(lerp(PX[p0], PX[p1], u), lerp(PY[p0], PY[p1], u))
          }
          if (any) {
            ctx.strokeStyle = `rgba(${BAND[b]}, ${(phone ? 0.24 + 0.56 * f : 0.12 + 0.46 * f).toFixed(3)})`
            ctx.stroke()
          }
        }
      }

      // the agent's light: where it is now (and where the wave is), in the volume
      const lights: [number, number, number, number, number][] = []
      for (const L of P.legs) {
        for (const [tt, wave] of [
          [c, 0],
          [wc, 1],
        ]) {
          if (tt < L.st || tt > L.st + L.du) continue
          const [a, b, u] = legAt(L, legDone(L, tt))
          const fade = Math.min(1, Math.min((tt - L.st) / L.du, 1 - (tt - L.st) / L.du) * 8)
          lights.push([lerp(BR.x[a], BR.x[b], u), lerp(BR.y[a], BR.y[b], u), lerp(BR.z[a], BR.z[b], u), fade, wave])
        }
      }

      // the points: far ones small and dim, near ones larger and brighter; they twinkle; the agent lights those around it
      for (let d = 0; d < ND; d++) {
        const f = (d + 0.5) / ND
        for (let b = 0; b < NB; b++) {
          let any = false
          for (let n = 0; n < NP - 1; n++) {
            if (PT_B[n] !== b || Math.min(ND - 1, (PD[n] * ND) | 0) !== d) continue
            let u = 1
            if (arriving) {
              u = clamp((ta - PT_D[n]) / 0.45, 0, 1)
              if (u <= 0) continue
              u = backOut(u)
            }
            const tw = fixed ? 1 : 1 + 0.14 * Math.sin(now / TW[n][0] + TW[n][1])
            const r = BR.r[n] * (0.5 + 0.7 * PD[n]) * PF[n] * pw * tw * u
            // the far points are out of focus: a soft dot instead of a sharp one
            if (PD[n] < 0.34) {
              const sr = r * 2.6
              ctx.globalAlpha = 0.3 + 0.9 * PD[n]
              ctx.drawImage(soft[b], PX[n] - sr, PY[n] - sr, 2 * sr, 2 * sr)
              ctx.globalAlpha = 1
              continue
            }
            if (!any) {
              ctx.beginPath()
              any = true
            }
            ctx.moveTo(PX[n] + r, PY[n])
            ctx.arc(PX[n], PY[n], r, 0, 6.2832)
          }
          if (any) {
            ctx.fillStyle = `rgba(${BAND[b]}, ${(0.38 + 0.62 * f).toFixed(3)})`
            ctx.fill()
          }
        }
      }
      if (lights.length) {
        ctx.globalCompositeOperation = 'lighter'
        for (let n = 0; n < NP - 1; n++) {
          let g = 0
          for (const [lx, ly, lz, fade, wave] of lights) {
            const dd = (BR.x[n] - lx) ** 2 + (BR.y[n] - ly) ** 2 + (BR.z[n] - lz) ** 2
            g = Math.max(g, fade * (wave ? 0.6 : 1) * Math.exp(-dd / 2600))
          }
          if (g < 0.03) continue
          const r = (7 + 7 * g) * (0.6 + 0.5 * PD[n]) * pw
          ctx.globalAlpha = 0.55 * g
          ctx.drawImage(sprite, PX[n] - r, PY[n] - r, 2 * r, 2 * r)
        }
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }

      // the way: drawn behind the agent, brighter and thicker as it passes, wiped by the fade; near parts thicker
      const K = phone ? 0.92 : clamp(k * 0.85, 0.9, 1.3)
      let lit = 0
      for (const e of P.segs) {
        const L = P.legs[e.leg]
        const p = clamp((legDone(L, c) - e.l0) / e.len, 0, 1)
        const q = clamp((legDone(L, dc) - e.l0) / e.len, 0, 1)
        if (p - q < 0.004) continue
        lit++
        const heat = c < e.t1 ? 1 : Math.exp(-(c - e.t1) / 700)
        const w = Math.exp(-(((wc - e.tm) / 380) ** 2))
        const dd = (PD[e.a] + PD[e.b]) / 2
        const cw = (1.3 + 1.6 * heat + 1.3 * w) * K * (0.62 + 0.55 * dd)
        const al = 0.6 + 0.4 * dd
        const xa = lerp(PX[e.a], PX[e.b], q)
        const ya = lerp(PY[e.a], PY[e.b], q)
        const xb = lerp(PX[e.a], PX[e.b], p)
        const yb = lerp(PY[e.a], PY[e.b], p)
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(${e.col}, ${((0.1 + 0.26 * heat + 0.3 * w) * al).toFixed(3)})`
        ctx.lineWidth = cw * 3.6
        ctx.beginPath()
        ctx.moveTo(xa, ya)
        ctx.lineTo(xb, yb)
        ctx.stroke()
        ctx.globalCompositeOperation = 'source-over'
        // over the block's light on a phone the way is whiter, to stand out from the brain
        ctx.strokeStyle = `rgba(${phone ? e.colW : e.col}, ${((0.8 + 0.2 * Math.max(heat, w)) * al).toFixed(3)})`
        ctx.lineWidth = cw
        ctx.stroke()
      }
      if (lit !== lastWay) {
        lastWay = lit
        root.dataset.way = String(lit)
      }
      // points on the way flash as the agent passes and stay brighter than the rest
      for (const m of P.mids) {
        const t = c - m.t
        if (t < 0 || dc >= m.t) continue
        const sh = t < 140 ? t / 140 : Math.exp(-(t - 140) / 420)
        const w = Math.exp(-(((wc - m.t) / 380) ** 2))
        const z = (0.62 + 0.55 * PD[m.p]) * K
        const hr = (6 + 9 * sh + 6 * w) * z
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.min(1, 0.22 + 0.55 * sh + 0.4 * w)
        ctx.drawImage(sprite, PX[m.p] - hr, PY[m.p] - hr, 2 * hr, 2 * hr)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = `rgb(${m.col})`
        ctx.beginPath()
        ctx.arc(PX[m.p], PY[m.p], (BR.r[m.p] * 1.2 + 2.4 * sh + 1.2 * w) * z, 0, 6.2832)
        ctx.fill()
      }

      // the tools: none at rest. A tool appears only when the agent reaches it on this way (a ripple, the disc,
      // the icon, the name for a moment) and is gone again as the way fades out. Far ones smaller, near ones larger.
      const R0 = phone ? 11 : clamp(k * 12, 12, 17)
      const order = NODES.map((_, i) => i).sort((a, b) => PD[NV[a]] - PD[NV[b]])
      order.forEach((i, rank) => {
        const el = nodeEls.current[i]
        const v = NV[i]
        const isCore = i === 0
        const t = c - P.arr[i]
        const on = t >= 0
        const z = on && dc > -1e8 ? clamp((dc - P.arr[i]) / (420 * FADE), 0, 1) ** 2 : 0
        vis[i] = 0
        want[i] = 0
        if (!el) return
        if (!on || z >= 1) {
          put(i, el, 'opacity', '0')
          el.classList.remove('is-on')
          return
        }
        const deep = (0.74 + 0.42 * PD[v]) * PF[v]
        const R = R0 * deep * (isCore ? 1.08 : 1)
        const w = Math.exp(-(((wc - P.arr[i]) / 420) ** 2))
        const sc = backOut(clamp(t / 560, 0, 1)) * (1 + 0.18 * w) * (1 - z)
        const col = hue(BR.x[v])
        const lc = hue(BR.x[v], true)
        const x = PX[v]
        const y = PY[v]
        const dim = 0.72 + 0.28 * PD[v]
        // the ripple, the halo, the disc
        const rp = clamp(t / 950, 0, 1)
        if (rp < 1) {
          ctx.strokeStyle = `rgba(${col}, ${(0.9 * (1 - rp) * dim).toFixed(3)})`
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.arc(x, y, R + 26 * deep * out3(rp), 0, 6.2832)
          ctx.stroke()
        }
        ctx.fillStyle = `rgba(${col}, ${((0.16 + 0.05 * Math.sin(now / 650 + i) + 0.3 * w) * (1 - z) * dim).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, Math.max(0, (R + 6 * deep) * Math.min(1, sc) + 4 * w), 0, 6.2832)
        ctx.fill()
        const rr = Math.max(0, R * sc)
        if (rr > 0.5) {
          ctx.globalAlpha = 1 - z * 0.6
          ctx.fillStyle = '#130d1f'
          ctx.beginPath()
          ctx.arc(x, y, rr, 0, 6.2832)
          ctx.fill()
          ctx.strokeStyle = `rgba(${lc}, ${dim.toFixed(3)})`
          ctx.lineWidth = 1.6
          ctx.stroke()
          ctx.globalAlpha = 1
        }
        // the icon and the name: elements over the canvas, at the tool's depth
        const si = backOut(clamp((t - 150) / 440, 0, 1)) * (1 + 0.12 * w) * (1 - z)
        put(i, el, 'opacity', '1')
        put(i, el, 'transform', `translate3d(${(x - M).toFixed(1)}px, ${(y - M).toFixed(1)}px, 0)`)
        put(i, el, 'zIndex', String(rank + 1))
        put(i, el, '--r', `${R.toFixed(1)}px`)
        put(i, el, '--is', Math.max(0.001, (si * R * 1.04) / 14).toFixed(3))
        put(i, el, '--io', (clamp((t - 150) / 220, 0, 1) * (1 - z) * (0.6 + 0.4 * dim)).toFixed(3))
        // the name keeps inside the block at its edges
        const half = (labW[i] || 0) / 2
        put(i, el, '--lx', `${(clamp(x - M, half + 2, W - half - 2) - (x - M)).toFixed(1)}px`)
        el.classList.toggle('is-on', sc > 0.5)
        nx[i] = x - M
        ny[i] = y - M
        nr[i] = R
        vis[i] = 1
        want[i] = !fixed && t > 80 && t < (isCore ? 1800 : 2000) ? 1 : 0
      })
      for (let i = 0; i < NN; i++) {
        const el = nodeEls.current[i]
        if (!el) continue
        if (want[i] && !named[i]) {
          // away from the middle of the brain; if another tool or name is there — the other side, or beside it
          const out = BR.y[NV[i]] < CY - 10 ? 1 : 0
          let best = out
          let bc = cost(i, out)
          for (const at of [1 - out, 2, 3]) {
            const c = cost(i, at) + (at >= 2 ? 30 : 0)
            if (c + 1 < bc) {
              bc = c
              best = at
            }
          }
          if (best !== side[i]) {
            if (SIDES[side[i]]) el.classList.remove(SIDES[side[i]])
            if (SIDES[best]) el.classList.add(SIDES[best])
            side[i] = best
          }
        }
        named[i] = want[i]
        el.classList.toggle('is-named', !!want[i])
      }

      // the agent: one bright point on each way, and the spark of the wave
      for (const [lx, ly, lz, fade, wave] of lights) {
        // project the agent's place the way the points are projected
        const cyw = Math.cos(yaw)
        const syw = Math.sin(yaw)
        const x = lx - CX
        const y = ly - CY
        const x1 = x * cyw + lz * syw
        const z1 = -x * syw + lz * cyw
        const y2 = y * Math.cos(pitch) + z1 * Math.sin(pitch)
        const z2 = -y * Math.sin(pitch) + z1 * Math.cos(pitch)
        const f = CAM / (CAM - z2)
        const hx = ox + x1 * f * k
        const hy = oy + y2 * f * k
        const dd = clamp((z2 / BR.zMax + 1) / 2, 0, 1)
        const sz = (0.6 + 0.4 * fade) * (wave ? 0.75 : 1) * K * (0.7 + 0.45 * dd)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = fade
        ctx.drawImage(sprite, hx - 13 * sz, hy - 13 * sz, 26 * sz, 26 * sz)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(hx, hy, 3.2 * sz, 0, 6.2832)
        ctx.fill()
      }
    }

    // the loop runs while the block is on screen; a still brain is drawn once (and again on a resize)
    let raf = 0
    let seen = true
    const looping = () => seen && s.shown && s.mode !== 'still'
    const frame = (now: number) => {
      raf = 0
      draw(now)
      if (looping()) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    s.kick = kick
    const ro = new ResizeObserver(() => {
      size()
      kick()
    })
    ro.observe(root)
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting
      kick()
    })
    io.observe(root)
    size()
    kick()
    // the names are measured in their font: again once the fonts are in
    let alive = true
    document.fonts?.ready.then(() => {
      if (!alive) return
      size()
      kick()
    })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      s.kick = () => {}
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div
      ref={box}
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
              style={{ '--ic': `rgb(${hue(BR.x[NV[i]], true)})` } as CSSProperties}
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
