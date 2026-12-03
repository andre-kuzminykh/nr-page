/*
 * The brain as a volume, built once from the familiar side picture (the old brain: front to the right).
 *
 * - The outline: the old picture's 25 outline points, smoothed and spaced evenly. It is the line where
 *   the two hemispheres meet (along the top of the brain it is the gap between them).
 * - The hemispheres: points spread evenly inside the outline, each hemisphere its own set (so the far one
 *   never hides behind the near one), each point lifted off the middle by how far it lies from the
 *   outline — a rounded dome towards the viewer for the near hemisphere, away for the far one.
 * - The connections: the triangles of each hemisphere's points (with the outline), without the ones that
 *   cross the notch under the frontal lobe.
 * - The AI Superagent sits between the hemispheres, in the middle, and reaches both.
 *
 * A fixed seed: the brain is the same on every load. Model units are the old picture's: x 40…575,
 * y 38…364; z is towards the viewer for the near hemisphere.
 */

export const CX = 307.5
export const CY = 201
export const X0 = 40
export const X1 = 575

/** The old side picture's outline, in order: back → top → front → under the frontal lobe → the temporal lobe → back. */
const RIM: [number, number][] = [
  [40, 205], [50.7, 158.2], [82.8, 114.8], [130.9, 78.1], [189.8, 54.7], [254, 41.3], [318.2, 38], [382.4, 44.7], [441.2, 61.4],
  [494.8, 88.1], [537.5, 128.2], [564.3, 171.6], [575, 211.7], [558.9, 248.4], [521.5, 275.1], [468, 288.5], [419.8, 288.5],
  [379.7, 271.8], [395.8, 311.9], [366.3, 345.3], [307.5, 363.6], [237.9, 360.3], [173.8, 338.6], [114.9, 305.2], [72.1, 258.4],
]

export interface Brain3D {
  /** model coordinates */
  x: Float32Array
  y: Float32Array
  z: Float32Array
  /** point size, model units */
  r: Float32Array
  /** 1 — the near hemisphere, -1 — the far one, 0 — the outline between them, 2 — the AI Superagent */
  side: Int8Array
  /** connections: pairs of point numbers */
  e: Uint16Array
  adj: number[][]
  core: number
  /** the height of a dome, model units */
  zMax: number
}

/* a fixed seed: the same brain on every load */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type P2 = [number, number]

/** A closed Catmull–Rom curve through the outline, `n` points per span. */
function smooth(pts: P2[], n: number): P2[] {
  const out: P2[] = []
  const m = pts.length
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + m) % m]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % m]
    const p3 = pts[(i + 2) % m]
    for (let k = 0; k < n; k++) {
      const t = k / n
      const t2 = t * t
      const t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  return out
}

/** `n` points evenly along a closed polyline. */
function resample(poly: P2[], n: number): P2[] {
  const m = poly.length
  const acc = [0]
  for (let i = 1; i <= m; i++) acc.push(acc[i - 1] + Math.hypot(poly[i % m][0] - poly[i - 1][0], poly[i % m][1] - poly[i - 1][1]))
  const total = acc[m]
  const out: P2[] = []
  let j = 0
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total
    while (acc[j + 1] < d) j++
    const u = (d - acc[j]) / (acc[j + 1] - acc[j] || 1)
    const a = poly[j]
    const b = poly[(j + 1) % m]
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])
  }
  return out
}

function inside(poly: P2[], x: number, y: number) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

/** Distance from a point to the outline. */
function edgeDist(poly: P2[], x: number, y: number) {
  let best = Infinity
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j]
    const [bx, by] = poly[i]
    const dx = bx - ax
    const dy = by - ay
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, Math.hypot(x - ax - dx * u, y - ay - dy * u))
  }
  return best
}

/** Points spread evenly inside the outline: no closer than `r` to each other and `inset` to the outline. */
function spread(poly: P2[], r: number, inset: number, rand: () => number): P2[] {
  const cell = r / Math.SQRT2
  const gx = Math.ceil(620 / cell)
  const gy = Math.ceil(420 / cell)
  const grid = new Int32Array(gx * gy).fill(-1)
  const pts: P2[] = []
  const active: number[] = []
  const ok = (x: number, y: number) => {
    if (!inside(poly, x, y) || edgeDist(poly, x, y) < inset) return false
    const cx = Math.floor(x / cell)
    const cy = Math.floor(y / cell)
    for (let j = Math.max(0, cy - 2); j <= Math.min(gy - 1, cy + 2); j++)
      for (let i = Math.max(0, cx - 2); i <= Math.min(gx - 1, cx + 2); i++) {
        const k = grid[j * gx + i]
        if (k >= 0 && Math.hypot(pts[k][0] - x, pts[k][1] - y) < r) return false
      }
    return true
  }
  const add = (x: number, y: number) => {
    pts.push([x, y])
    active.push(pts.length - 1)
    grid[Math.floor(y / cell) * gx + Math.floor(x / cell)] = pts.length - 1
  }
  add(280 + rand() * 40, 180 + rand() * 40)
  while (active.length) {
    const ai = Math.floor(rand() * active.length)
    const [px, py] = pts[active[ai]]
    let found = false
    for (let t = 0; t < 40; t++) {
      const a = rand() * Math.PI * 2
      const d = r * (1 + rand() * 0.8)
      const x = px + Math.cos(a) * d
      const y = py + Math.sin(a) * d
      if (x > 0 && y > 0 && x < 620 && y < 420 && ok(x, y)) {
        add(x, y)
        found = true
        break
      }
    }
    if (!found) active.splice(ai, 1)
  }
  return pts
}

/** Delaunay triangles of a point set (Bowyer–Watson; about a hundred points). */
function delaunay(P: P2[]): [number, number, number][] {
  const n = P.length
  const pts: P2[] = P.concat([
    [-3000, -3000],
    [4000, -3000],
    [500, 4000],
  ])
  let tris: [number, number, number][] = [[n, n + 1, n + 2]]
  const circ = (t: [number, number, number]) => {
    const [ax, ay] = pts[t[0]]
    const [bx, by] = pts[t[1]]
    const [cx, cy] = pts[t[2]]
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
    const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
    return [ux, uy, (ax - ux) ** 2 + (ay - uy) ** 2]
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i]
    const keep: [number, number, number][] = []
    const edges = new Map<string, [number, number]>()
    for (const t of tris) {
      const [ux, uy, r2] = circ(t)
      if ((x - ux) ** 2 + (y - uy) ** 2 < r2) {
        for (const [a, b] of [
          [t[0], t[1]],
          [t[1], t[2]],
          [t[2], t[0]],
        ]) {
          const k = a < b ? `${a},${b}` : `${b},${a}`
          if (edges.has(k)) edges.delete(k)
          else edges.set(k, [a, b])
        }
      } else keep.push(t)
    }
    tris = keep
    for (const [a, b] of edges.values()) tris.push([a, b, i])
  }
  return tris.filter((t) => t[0] < n && t[1] < n && t[2] < n)
}

/**
 * The brain. `rim` — points along the outline; `step` — the spacing of a hemisphere's points;
 * `depth` — the height of a dome (half the brain's thickness).
 */
export function brain3d(opts: { rim?: number; step?: number; depth?: number; seed?: number } = {}): Brain3D {
  const outline = smooth(RIM, 12)
  const rim = resample(outline, opts.rim ?? 32)
  const step = opts.step ?? 50
  const depth = opts.depth ?? 128
  const seed = opts.seed ?? 20261202
  const nr = rim.length
  const sides = [1, -1].map((s, k) => ({ s, pts: spread(outline, step, step * 0.5, rng(seed + k * 7919)) }))
  const reach = Math.max(...sides.flatMap(({ pts }) => pts.map(([px, py]) => edgeDist(outline, px, py))))
  const N = nr + sides[0].pts.length + sides[1].pts.length + 1
  const x = new Float32Array(N)
  const y = new Float32Array(N)
  const z = new Float32Array(N)
  const r = new Float32Array(N)
  const side = new Int8Array(N)
  const rand = rng(seed + 31)
  for (let k = 0; k < nr; k++) {
    x[k] = rim[k][0]
    y[k] = rim[k][1]
    side[k] = 0
  }
  const pairs = new Set<string>()
  const link = (a: number, b: number) => pairs.add(a < b ? `${a},${b}` : `${b},${a}`)
  for (let i = 0; i < nr; i++) link(i, (i + 1) % nr)
  let at = nr
  for (const { s, pts } of sides) {
    const base = at
    pts.forEach(([px, py], k) => {
      const u = Math.min(1, edgeDist(outline, px, py) / reach)
      x[base + k] = px
      y[base + k] = py
      // an ellipse across the brain: steep at the outline, flat in the middle
      z[base + k] = s * depth * Math.sqrt(1 - (1 - u) * (1 - u))
      side[base + k] = s
    })
    at += pts.length
    // the triangles of this hemisphere with the outline, without the ones outside it and the long slivers
    const flat = rim.concat(pts)
    const id = (k: number) => (k < nr ? k : base + k - nr)
    for (const t of delaunay(flat)) {
      const cx = (flat[t[0]][0] + flat[t[1]][0] + flat[t[2]][0]) / 3
      const cy = (flat[t[0]][1] + flat[t[1]][1] + flat[t[2]][1]) / 3
      if (!inside(outline, cx, cy)) continue
      let long = false
      for (const [a, b] of [
        [t[0], t[1]],
        [t[1], t[2]],
        [t[2], t[0]],
      ])
        if (Math.hypot(flat[a][0] - flat[b][0], flat[a][1] - flat[b][1]) > step * 1.95) long = true
      if (long) continue
      for (const [a, b] of [
        [t[0], t[1]],
        [t[1], t[2]],
        [t[2], t[0]],
      ]) {
        // two outline points: only neighbours along the outline (no chords across the notch)
        if (a < nr && b < nr) continue
        link(id(a), id(b))
      }
    }
  }
  for (let i = 0; i < N - 1; i++) r[i] = 1.7 + rand() * 1.2
  const core = N - 1
  x[core] = 272
  y[core] = 214
  z[core] = 0
  r[core] = 2.6
  side[core] = 2
  const e: number[] = []
  for (const p of pairs) {
    const [a, b] = p.split(',').map(Number)
    e.push(a, b)
  }
  // the AI Superagent reaches the nearest points of both hemispheres
  for (const s of [1, -1]) {
    const near: [number, number][] = []
    for (let i = 0; i < core; i++) if (side[i] === s) near.push([Math.hypot(x[i] - x[core], y[i] - y[core], z[i] - z[core]), i])
    near.sort((a, b) => a[0] - b[0])
    for (const [, i] of near.slice(0, 3)) e.push(core, i)
  }
  const adj: number[][] = Array.from({ length: N }, () => [])
  for (let i = 0; i < e.length; i += 2) {
    adj[e[i]].push(e[i + 1])
    adj[e[i + 1]].push(e[i])
  }
  return { x, y, z, r, side, e: Uint16Array.from(e), adj, core, zMax: depth }
}

/** The point of a hemisphere nearest to a place on the side picture (for the tools), not one of `taken`. */
export function nearest(B: Brain3D, px: number, py: number, s: number, taken: Set<number> = new Set()) {
  let best = -1
  let bd = Infinity
  for (let i = 0; i < B.core; i++) {
    if (B.side[i] !== s || taken.has(i)) continue
    const d = Math.hypot(B.x[i] - px, B.y[i] - py)
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return best
}

/** The shortest way along the connections (3D length); points in `avoid` cost more (the way goes round other tools). */
export function route(B: Brain3D, from: number, to: number, avoid: Set<number> = new Set()): number[] {
  const N = B.x.length
  const dist = new Float64Array(N).fill(Infinity)
  const prev = new Int32Array(N).fill(-1)
  const done = new Uint8Array(N)
  dist[from] = 0
  for (;;) {
    let u = -1
    let best = Infinity
    for (let i = 0; i < N; i++)
      if (!done[i] && dist[i] < best) {
        best = dist[i]
        u = i
      }
    if (u < 0 || u === to) break
    done[u] = 1
    for (const v of B.adj[u]) {
      const w = Math.hypot(B.x[v] - B.x[u], B.y[v] - B.y[u], B.z[v] - B.z[u]) * (avoid.has(v) && v !== to ? 6 : 1)
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w
        prev[v] = u
      }
    }
  }
  const path = [to]
  while (path[0] !== from && prev[path[0]] >= 0) path.unshift(prev[path[0]])
  return path
}
