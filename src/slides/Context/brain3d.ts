/*
 * The brain in three dimensions — geometry only (no drawing, no React).
 *
 * The side silhouette is the one the site has always had (the front to the right, the temporal lobe
 * below with its notch). It is inflated into a volume: the outline is the rim (the midline of the brain,
 * where the two hemispheres meet), and every point inside the outline stands out to both sides as far as
 * it is from the rim — near the rim the surface turns round, in the middle it is the full width. So the
 * brain is the familiar shape from the side, two hemispheres from above, and a real volume in between.
 *
 * Points: the rim, a ring just inside it, and an even grid inside — once for each side. Connections: a
 * triangulation of the points on each side (the same pattern on both), the rim shared — the graph the
 * agent walks, barely seen at rest. What shows of the brain itself: the gyri (the outlines of a folding
 * pattern, lifted onto both sides) over its body (one dark shape). Units are those of the old picture
 * (the brain is about 535 long), so the speeds of the walk carry over.
 */

/** The outline, side view, the front to the right (the old picture's coordinates). */
const SIL: [number, number][] = [
  [40, 205], [50.7, 158.2], [82.8, 114.8], [130.9, 78.1], [189.8, 54.7], [254, 41.3], [318.2, 38], [382.4, 44.7],
  [441.2, 61.4], [494.8, 88.1], [537.5, 128.2], [564.3, 171.6], [575, 211.7], [558.9, 248.4], [521.5, 275.1],
  [468, 288.5], [419.8, 288.5], [379.7, 271.8], [395.8, 311.9], [366.3, 345.3], [307.5, 363.6], [237.9, 360.3],
  [173.8, 338.6], [114.9, 305.2], [72.1, 258.4],
]
export const CX = 307.5
export const CY = 200

/**
 * The main folds of the side (the sulci), on the side picture: the lateral one from the notch back and up,
 * the central one from the top down to it, the two beside it, two along the front, two along the temporal
 * lobe, one across the back. They only guide the pattern of the surface (see `gyri`): the gyri run along
 * them, as they do in a brain, and the first two stay deep.
 */
const FOLDS: [number, number][][] = [
  [[381, 272], [350, 258], [318, 247], [288, 236], [262, 224], [246, 208]],
  [[300, 46], [306, 80], [318, 118], [330, 156], [340, 192], [350, 226]],
  [[352, 52], [360, 88], [372, 128], [384, 168], [394, 210]],
  [[252, 54], [258, 92], [268, 132], [280, 172], [292, 210]],
  [[374, 108], [420, 96], [468, 104], [512, 130]],
  [[394, 178], [440, 170], [492, 180], [532, 202]],
  [[390, 300], [350, 288], [306, 278], [262, 266], [222, 250], [198, 232]],
  [[360, 332], [312, 324], [262, 314], [214, 300], [172, 282]],
  [[268, 150], [228, 148], [186, 158], [146, 176], [114, 196]],
  [[150, 112], [128, 150], [106, 188], [94, 224]],
]

/**
 * How far the stripes of each fold reach, in widths of a gyrus pair: the lateral fold and the temporal
 * ones far (their gyri are long and run along them), the central one only to its two neighbours (the
 * gyri in front of it and behind it), the rest about one pair; 0 — the fold guides nothing.
 */
const REACH = [1.3, 0.75, 0, 0, 1.1, 1.1, 1.3, 1.2, 1, 0.8]

/** Half the width of the brain at its thickest, from the midline to the side. */
const W = 168
/** How fast the surface turns from the rim to the full width (2 — a circle; more — fuller sides). */
const ROUND = 2.4
/** Along the top the hemispheres part: half the width of the gap between them. */
const GAP = 10

/** A small fixed random sequence: the same brain on every load. */
function seq(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** One pass of corner cutting: a rounder outline that keeps the notch. */
function chaikin(p: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
  }
  return out
}

/** Points along a closed line, evenly spaced. */
function resample(p: [number, number][], n: number): [number, number][] {
  const seg: number[] = []
  let total = 0
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    seg.push(l)
    total += l
  }
  const out: [number, number][] = []
  let i = 0
  let acc = 0
  for (let k = 0; k < n; k++) {
    const at = (k / n) * total
    while (acc + seg[i] < at) acc += seg[i++]
    const f = (at - acc) / seg[i]
    const a = p[i]
    const b = p[(i + 1) % p.length]
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
  }
  return out
}

function inside(poly: [number, number][], x: number, y: number) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

function distTo(poly: [number, number][], x: number, y: number) {
  let d = Infinity
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const ex = x - a[0] - t * dx
    const ey = y - a[1] - t * dy
    const q = ex * ex + ey * ey
    if (q < d) d = q
  }
  return Math.sqrt(d)
}

/**
 * The surface of a brain: gyri and the sulci between them, over the side picture. It starts as stripes
 * along the main folds and is let to settle the way patterns on living things do (a Turing pattern:
 * each place leans towards what is near it and away from what is a little further) — so the gyri wind,
 * fork and end like real ones, yet keep the anatomy: they follow the folds, the lateral and the central
 * sulci stay deep. The result is the outline of every gyrus: closed lines on the side picture.
 */
function gyri(rim: [number, number][], rnd: () => number): [number, number][][] {
  const C = 4
  const X0 = 36
  const Y0 = 34
  const NX = 137
  const NY = 85
  const n = NX * NY
  const lam = 26
  const mask = new Uint8Array(n)
  const pin = new Uint8Array(n)
  let u = new Float32Array(n)
  // the folds as segments, for the distances
  const segs: number[] = []
  FOLDS.forEach((f, fi) => {
    if (!REACH[fi]) return
    for (let i = 1; i < f.length; i++) segs.push(f[i - 1][0], f[i - 1][1], f[i][0], f[i][1], fi)
  })
  // inside the outline: row by row, between the crossings of the outline
  for (let j = 0; j < NY; j++) {
    const y = Y0 + j * C
    const xs: number[] = []
    for (let i = 0, q = rim.length - 1; i < rim.length; q = i++) {
      const [xi, yi] = rim[i]
      const [xq, yq] = rim[q]
      if (yi > y !== yq > y) xs.push(((xq - xi) * (y - yi)) / (yq - yi) + xi)
    }
    xs.sort((a, b) => a - b)
    for (let q = 0; q + 1 < xs.length; q += 2)
      for (let i = Math.max(0, Math.ceil((xs[q] - X0) / C)); i < NX && X0 + i * C < xs[q + 1]; i++) mask[j * NX + i] = 1
  }
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const x = X0 + i * C
      const y = Y0 + j * C
      const k = j * NX + i
      if (!mask[k]) {
        u[k] = -0.3
        continue
      }
      let dg = Infinity
      let dp = Infinity
      let reach = 1
      for (let q = 0; q < segs.length; q += 5) {
        const ax = segs[q]
        const ay = segs[q + 1]
        const dx = segs[q + 2] - ax
        const dy = segs[q + 3] - ay
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        const d = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2
        if (d < dg) {
          dg = d
          reach = REACH[segs[q + 4]]
        }
        if (segs[q + 4] < 2 && d < dp) dp = d
      }
      dg = Math.sqrt(dg)
      if (dp < 3.6 * 3.6) pin[k] = 1
      // stripes along the nearest fold close to it, and freedom further away
      u[k] = -Math.cos((2 * Math.PI * dg) / lam) * Math.exp(-((dg / (reach * lam)) ** 2)) + (rnd() - 0.5)
    }
  // a blur: a box along the rows, then along the columns (the edges repeat the last cell)
  const tmp = new Float32Array(n)
  const ends = (len: number, r: number) => {
    const hi = new Int32Array(len)
    const lo = new Int32Array(len)
    for (let i = 0; i < len; i++) {
      hi[i] = Math.min(len - 1, i + r)
      lo[i] = Math.max(0, i - r - 1)
    }
    return [hi, lo]
  }
  const E = [1, 3].map((r) => [...ends(NX, r), ...ends(NY, r)])
  const box = (a: Float32Array, r: number) => {
    const k = 2 * r + 1
    const [hx, lx, hy, ly] = E[r === 1 ? 0 : 1]
    for (let j = 0; j < NY; j++) {
      const o = j * NX
      let acc = (r + 1) * a[o]
      for (let q = 0; q < r; q++) acc += a[o + q]
      for (let i = 0; i < NX; i++) {
        acc += a[o + hx[i]] - a[o + lx[i]]
        tmp[o + i] = acc / k
      }
    }
    for (let i = 0; i < NX; i++) {
      let acc = (r + 1) * tmp[i]
      for (let q = 0; q < r; q++) acc += tmp[q * NX + i]
      for (let j = 0; j < NY; j++) {
        acc += tmp[hy[j] * NX + i] - tmp[ly[j] * NX + i]
        a[j * NX + i] = acc / k
      }
    }
  }
  const blur = (src: Float32Array, r: number) => {
    const a = Float32Array.from(src)
    for (let pass = 0; pass < 3; pass++) box(a, r)
    return a
  }
  for (let it = 0; it < 16; it++) {
    const near = blur(u, 1)
    const far = blur(u, 3)
    let sum = 0
    let cnt = 0
    for (let k = 0; k < n; k++) {
      let v = u[k] + (near[k] > far[k] ? 0.25 : -0.25)
      v = v > 1 ? 1 : v < -1 ? -1 : v
      if (!mask[k]) v = -0.3
      else if (pin[k]) v = -1
      else {
        sum += v
        cnt++
      }
      u[k] = v
    }
    const m = (sum / (cnt || 1)) * 0.5
    for (let k = 0; k < n; k++) if (mask[k] && !pin[k]) u[k] -= m
  }
  box(u, 1)
  box(u, 1)

  // the outlines of the gyri: where the field crosses zero (marching squares), joined into lines
  const ex = new Map<number, [number, number]>()
  const cross = (id: number, x0: number, y0: number, v0: number, x1: number, y1: number, v1: number) => {
    if (!ex.has(id)) {
      const t = v0 / (v0 - v1)
      ex.set(id, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t])
    }
    return id
  }
  const link = new Map<number, number[]>()
  const pair: [number, number][] = []
  for (let j = 0; j < NY - 1; j++)
    for (let i = 0; i < NX - 1; i++) {
      const k = j * NX + i
      const v = [u[k], u[k + 1], u[k + NX + 1], u[k + NX]]
      const x0 = X0 + i * C
      const y0 = Y0 + j * C
      const at: number[] = []
      // the four sides: top, right, bottom, left — each crossing named by its grid edge
      if (v[0] > 0 !== v[1] > 0) at.push(cross(2 * k, x0, y0, v[0], x0 + C, y0, v[1]))
      if (v[1] > 0 !== v[2] > 0) at.push(cross(2 * (k + 1) + 1, x0 + C, y0, v[1], x0 + C, y0 + C, v[2]))
      if (v[3] > 0 !== v[2] > 0) at.push(cross(2 * (k + NX), x0, y0 + C, v[3], x0 + C, y0 + C, v[2]))
      if (v[0] > 0 !== v[3] > 0) at.push(cross(2 * k + 1, x0, y0, v[0], x0, y0 + C, v[3]))
      for (let q = 0; q + 1 < at.length; q += 2) {
        const s0 = pair.length
        pair.push([at[q], at[q + 1]])
        for (const e of [at[q], at[q + 1]]) {
          const l = link.get(e)
          if (l) l.push(s0)
          else link.set(e, [s0])
        }
      }
    }
  const used = new Uint8Array(pair.length)
  const lines: [number, number][][] = []
  for (let s0 = 0; s0 < pair.length; s0++) {
    if (used[s0]) continue
    used[s0] = 1
    const ids = [pair[s0][0], pair[s0][1]]
    // walk forward from the end, then backward from the start
    for (const back of [false, true]) {
      for (;;) {
        const end = back ? ids[0] : ids[ids.length - 1]
        const next = (link.get(end) ?? []).find((q) => !used[q])
        if (next === undefined) break
        used[next] = 1
        const other = pair[next][0] === end ? pair[next][1] : pair[next][0]
        if (back) ids.unshift(other)
        else ids.push(other)
      }
    }
    // one pass of corner cutting: the lines of the grid become smooth curves
    const closed = ids.length > 3 && ids[0] === ids[ids.length - 1]
    const raw = ids.map((id) => ex.get(id)!)
    let line: [number, number][]
    if (closed) {
      line = chaikin(raw.slice(0, -1))
      line.push(line[0])
    } else {
      line = [raw[0]]
      for (let q = 0; q < raw.length - 1; q++) {
        const a = raw[q]
        const b = raw[q + 1]
        line.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
      }
      line.push(raw[raw.length - 1])
    }
    let len = 0
    for (let q = 1; q < line.length; q++) len += Math.hypot(line[q][0] - line[q - 1][0], line[q][1] - line[q - 1][1])
    // the smallest islands are noise, not gyri
    if (len > 48) lines.push(line)
  }
  return lines
}

/** Delaunay triangulation (Bowyer–Watson) — a hundred points, once. */
function delaunay(p: [number, number][]): [number, number, number][] {
  const n = p.length
  const pts = [...p, [-1e4, -1e4], [1e4, -1e4], [0, 1e4]] as [number, number][]
  let tris: [number, number, number][] = [[n, n + 1, n + 2]]
  const circ = (t: [number, number, number]) => {
    const [a, b, c] = t.map((k) => pts[k])
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
    const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d
    const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d
    return [ux, uy, (a[0] - ux) ** 2 + (a[1] - uy) ** 2]
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i]
    const bad: [number, number, number][] = []
    const keep: [number, number, number][] = []
    for (const t of tris) {
      const [ux, uy, r2] = circ(t)
      if ((x - ux) ** 2 + (y - uy) ** 2 < r2) bad.push(t)
      else keep.push(t)
    }
    const edges = new Map<string, [number, number]>()
    for (const t of bad)
      for (let k = 0; k < 3; k++) {
        const a = t[k]
        const b = t[(k + 1) % 3]
        const key = a < b ? `${a},${b}` : `${b},${a}`
        if (edges.has(key)) edges.delete(key)
        else edges.set(key, [a, b])
      }
    for (const [a, b] of edges.values()) keep.push([a, b, i])
    tris = keep
  }
  return tris.filter((t) => t.every((k) => k < n))
}

export interface Brain3D {
  /** x, y, z of every point (x to the front, y up, z to the viewer's side). */
  p: Float32Array
  /**
   * The gyri: their outlines on both hemispheres, as short runs of a few points each (x, y, z one after
   * another); `runs` holds where each run starts in it (and one more — the end), in points.
   */
  lines: Float32Array
  runs: Uint32Array
  /** How big each point is drawn (about 0.8–1.3). */
  size: Float32Array
  /** Connections — pairs of point numbers. */
  e: Uint16Array
  /**
   * The body: the brain as one shape, drawn a shade darker than what lies behind it, under the lines. Points
   * (x, y, z) on rings from the rim in towards the middle of each side, close together by the rim, where the
   * surface turns; the first one is the middle of the brain. The brain is round from its middle outwards, so
   * its outline on the screen is, around the middle, the farthest point in every direction.
   */
  body: Float32Array
  /** Neighbours with distances, for the ways. */
  adj: [number, number][][]
  /** Point numbers: the AI Superagent (inside the near side), then the tools by side position. */
  core: number
  /** The near-side point closest to a place on the side picture. */
  near: (x: number, y: number, used: Set<number>) => number
  /** Front-to-back extent, for the arrival wave. */
  x0: number
  x1: number
}

let cache: Brain3D | null = null

export function brain3d(): Brain3D {
  if (cache) return cache
  const rnd = seq(20261202)
  const rim = resample(chaikin(SIL), 34)
  // how far a place is from the rim, and the most there is
  let dmax = 0
  for (let x = 40; x <= 575; x += 6)
    for (let y = 38; y <= 364; y += 6) if (inside(rim, x, y)) dmax = Math.max(dmax, distTo(rim, x, y))
  const lift = (x: number, y: number) => {
    const h = Math.min(1, distTo(rim, x, y) / dmax)
    return W * (1 - (1 - h) ** ROUND) ** (1 / ROUND)
  }

  // a ring just inside the rim — where the surface turns
  const ring: [number, number][] = []
  const ringPath = resample(rim, 30)
  ringPath.forEach((q, i) => {
    const a = ringPath[(i + ringPath.length - 1) % ringPath.length]
    const b = ringPath[(i + 1) % ringPath.length]
    const tx = b[0] - a[0]
    const ty = b[1] - a[1]
    const l = Math.hypot(tx, ty) || 1
    for (const s of [1, -1]) {
      const x = q[0] + (s * -ty * 26) / l
      const y = q[1] + (s * tx * 26) / l
      if (inside(rim, x, y) && distTo(rim, x, y) > 17) {
        ring.push([x, y])
        break
      }
    }
  })
  // an even grid inside, a little uneven
  const grid: [number, number][] = []
  const step = 56
  for (let r = 0, y = 38; y <= 364; r++, y += step * 0.866)
    for (let x = 40 + (r % 2 ? step / 2 : 0); x <= 575; x += step) {
      const jx = x + (rnd() - 0.5) * step * 0.34
      const jy = y + (rnd() - 0.5) * step * 0.34
      if (inside(rim, jx, jy) && distTo(rim, jx, jy) > 50) grid.push([jx, jy])
    }
  const side = [...ring, ...grid]

  // points: the rim — one along the bottom, two along the top (the gap between the hemispheres) —
  // then the near side, then the far side, then the core
  const P: number[] = []
  const S: number[] = []
  const rimNear: number[] = []
  const rimFar: number[] = []
  for (const [x, y] of rim) {
    const part = Math.min(1, Math.max(0, (CY - y - 5) / 70))
    rimNear.push(P.length / 3)
    P.push(x - CX, CY - y, GAP * part)
    S.push(0.85 + rnd() * 0.3)
    if (part > 0.02) {
      rimFar.push(P.length / 3)
      P.push(x - CX, CY - y, -GAP * part)
      S.push(0.85 + rnd() * 0.3)
    } else rimFar.push(rimNear[rimNear.length - 1])
  }
  const nearAt = P.length / 3
  for (const [x, y] of side) {
    P.push(x - CX, CY - y, lift(x, y))
    S.push(0.85 + rnd() * 0.45)
  }
  const farAt = P.length / 3
  for (const [x, y] of side) {
    P.push(x - CX, CY - y, -lift(x, y))
    S.push(0.85 + rnd() * 0.45)
  }

  // connections: the same triangulation on both sides, without the triangles outside the outline
  const flat = [...rim, ...side]
  const tris = delaunay(flat).filter((t) => {
    const mx = (flat[t[0]][0] + flat[t[1]][0] + flat[t[2]][0]) / 3
    const my = (flat[t[0]][1] + flat[t[1]][1] + flat[t[2]][1]) / 3
    return inside(rim, mx, my)
  })
  // fewer, more natural connections: each triangle gives up its longest side (the rim stays whole)
  const len2 = (a: number, b: number) => Math.hypot(flat[a][0] - flat[b][0], flat[a][1] - flat[b][1])
  const longest = new Set<string>()
  for (const t of tris) {
    let lk = ''
    let ll = -1
    for (let k = 0; k < 3; k++) {
      const a = t[k]
      const b = t[(k + 1) % 3]
      const l = len2(a, b)
      if (l > ll) {
        ll = l
        lk = a < b ? `${a},${b}` : `${b},${a}`
      }
    }
    longest.add(lk)
  }
  const seen = new Set<string>()
  const E: number[] = []
  const idx = (k: number, far: boolean) => (k < rim.length ? (far ? rimFar[k] : rimNear[k]) : (far ? farAt : nearAt) + k - rim.length)
  const add = (a: number, b: number) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`
    if (a === b || seen.has(key)) return
    seen.add(key)
    E.push(a, b)
  }
  for (const far of [false, true])
    for (const t of tris)
      for (let k = 0; k < 3; k++) {
        const a = t[k]
        const b = t[(k + 1) % 3]
        const len = len2(a, b)
        // the rim itself stays; inside, a triangle's longest side goes, and so does anything too long
        const bothRim = a < rim.length && b < rim.length
        const onRim = bothRim && (Math.abs(a - b) === 1 || Math.abs(a - b) === rim.length - 1)
        if (!onRim && (bothRim || len > 92 || longest.has(a < b ? `${a},${b}` : `${b},${a}`))) continue
        add(idx(a, far), idx(b, far))
      }

  // and every point keeps its two nearest neighbours on its side: the ways do not detour over the rim
  const d3_ = (a: number, b: number) => {
    const x = P[a * 3] - P[b * 3]
    const y = P[a * 3 + 1] - P[b * 3 + 1]
    const z = P[a * 3 + 2] - P[b * 3 + 2]
    return Math.sqrt(x * x + y * y + z * z)
  }
  for (const far of [false, true]) {
    const mine: number[] = []
    for (let k = 0; k < flat.length; k++) mine.push(idx(k, far))
    for (const a of mine) {
      let b1 = -1
      let b2 = -1
      let d1 = Infinity
      let d2 = Infinity
      for (const b of mine) {
        if (b === a) continue
        const d = d3_(a, b)
        if (d < d1) {
          b2 = b1
          d2 = d1
          b1 = b
          d1 = d
        } else if (d < d2) {
          b2 = b
          d2 = d
        }
      }
      if (b1 >= 0 && d1 < 78) add(a, b1)
      if (b2 >= 0 && d2 < 78) add(a, b2)
    }
  }

  // the AI Superagent: inside the near half, behind the middle of the side
  const core = P.length / 3
  const cx = 270
  const cy = 223.4
  P.push(cx - CX, CY - cy, lift(cx, cy) * 0.5)
  S.push(1)
  const d3 = (a: number, b: number) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2])
  const byDist: number[] = []
  for (let k = nearAt; k < farAt; k++) byDist.push(k)
  byDist.sort((a, b) => d3(core, a) - d3(core, b))
  for (const k of byDist.slice(0, 5)) add(core, k)

  const n = P.length / 3
  const adj: [number, number][][] = Array.from({ length: n }, () => [])
  for (let i = 0; i < E.length; i += 2) {
    const l = d3(E[i], E[i + 1])
    adj[E[i]].push([E[i + 1], l])
    adj[E[i + 1]].push([E[i], l])
  }
  const near = (x: number, y: number, used: Set<number>) => {
    let best = nearAt
    let bd = Infinity
    for (let k = nearAt; k < farAt; k++) {
      if (used.has(k)) continue
      const d = Math.hypot(P[k * 3] - (x - CX), P[k * 3 + 1] - (CY - y))
      if (d < bd) {
        bd = d
        best = k
      }
    }
    used.add(best)
    return best
  }
  // the gyri: their outlines lifted onto both surfaces, cut into short runs (each is drawn at its own depth)
  const liftD = (d: number) => W * (1 - (1 - Math.min(1, Math.max(0, d) / dmax)) ** ROUND) ** (1 / ROUND)
  const LV: number[] = []
  const LR: number[] = [0]
  // (a seed of its own: the pattern was chosen among a few — this one reads most like a brain)
  const outlines = gyri(rim, seq(6))
  for (const far of [false, true])
    for (const line of outlines) {
      const pts = line.map(([x, y]) => {
        const z = inside(rim, x, y) ? liftD(distTo(rim, x, y)) : 0
        const part = Math.min(1, Math.max(0, (CY - y - 5) / 70))
        const zz = z + GAP * part * (1 - z / W)
        return [x - CX, CY - y, far ? -zz : zz]
      })
      for (let q = 0; q < pts.length - 1; q += 6) {
        for (let r = q; r <= Math.min(pts.length - 1, q + 6); r++) LV.push(...pts[r])
        LR.push(LV.length / 3)
      }
    }
  // the body (see `body`): along the top the rims of the two sides part, as the gyri do
  const BN = 144
  const sil = resample(chaikin(chaikin(SIL)), BN)
  const BV: number[] = [0, 0, 0]
  for (const far of [false, true])
    for (const f of [1, 0.99, 0.97, 0.94, 0.9, 0.85, 0.78, 0.7])
      for (let k = 0; k < BN; k++) {
        const x = CX + f * (sil[k][0] - CX)
        const y = CY + f * (sil[k][1] - CY)
        const z = f < 1 && inside(rim, x, y) ? liftD(distTo(rim, x, y)) : 0
        const part = Math.min(1, Math.max(0, (CY - y - 5) / 70))
        const zz = z + GAP * part * (1 - z / W)
        BV.push(x - CX, CY - y, far ? -zz : zz)
      }
  cache = {
    p: new Float32Array(P),
    lines: new Float32Array(LV),
    runs: new Uint32Array(LR),
    size: new Float32Array(S),
    e: new Uint16Array(E),
    body: new Float32Array(BV),
    adj,
    core,
    near,
    x0: 40 - CX,
    x1: 575 - CX,
  }
  return cache
}

/** Directed connections, for the ways: where each starts and ends, how long it is, which leave each point. */
let dir: { from: Int32Array; to: Int32Array; len: Float32Array; out: number[][] } | null = null

/**
 * The way between two points along the connections: the shortest, but a turn costs a little (the sharper,
 * the more), so the agent runs smoothly through the brain rather than zig-zagging along its edge; the
 * points in `avoid` (the other tools) are gone round, and the connections in `taken` (the way so far,
 * "a,b" with a < b) are used again only if there is no other way near.
 */
export function route(g: Brain3D, from: number, to: number, avoid?: Set<number>, taken?: Set<string>): number[] {
  const n = g.adj.length
  if (!dir) {
    const f: number[] = []
    const t: number[] = []
    const l: number[] = []
    const out: number[][] = Array.from({ length: n }, () => [])
    g.adj.forEach((list, u) =>
      list.forEach(([v, len]) => {
        out[u].push(f.length)
        f.push(u)
        t.push(v)
        l.push(len)
      }),
    )
    dir = { from: new Int32Array(f), to: new Int32Array(t), len: new Float32Array(l), out }
  }
  const D = dir
  const m = D.from.length
  const unit = (e: number) => {
    const a = D.from[e] * 3
    const b = D.to[e] * 3
    return [(g.p[b] - g.p[a]) / D.len[e], (g.p[b + 1] - g.p[a + 1]) / D.len[e], (g.p[b + 2] - g.p[a + 2]) / D.len[e]]
  }
  const TURN = 34
  const cost = new Float64Array(m).fill(Infinity)
  const prev = new Int32Array(m).fill(-1)
  // a small binary heap of [cost, connection]
  const heap: [number, number][] = []
  const push = (c: number, e: number) => {
    heap.push([c, e])
    let i = heap.length - 1
    while (i > 0) {
      const j = (i - 1) >> 1
      if (heap[j][0] <= heap[i][0]) break
      ;[heap[i], heap[j]] = [heap[j], heap[i]]
      i = j
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      let i = 0
      for (;;) {
        const a = 2 * i + 1
        const b = a + 1
        let k = i
        if (a < heap.length && heap[a][0] < heap[k][0]) k = a
        if (b < heap.length && heap[b][0] < heap[k][0]) k = b
        if (k === i) break
        ;[heap[i], heap[k]] = [heap[k], heap[i]]
        i = k
      }
    }
    return top
  }
  for (const e of D.out[from]) {
    cost[e] = D.len[e]
    push(cost[e], e)
  }
  let end = -1
  while (heap.length) {
    const [c, e] = pop()
    if (c > cost[e]) continue
    if (D.to[e] === to) {
      end = e
      break
    }
    const ue = unit(e)
    for (const f of D.out[D.to[e]]) {
      if (D.to[f] === D.from[e]) continue
      const uf = unit(f)
      const turn = 1 - (ue[0] * uf[0] + ue[1] * uf[1] + ue[2] * uf[2])
      // the other tools are not passed through — a way there would look like a stop
      const nc =
        c +
        D.len[f] +
        TURN * turn +
        (avoid && D.to[f] !== to && avoid.has(D.to[f]) ? 400 : 0) +
        (taken?.has(D.from[f] < D.to[f] ? `${D.from[f]},${D.to[f]}` : `${D.to[f]},${D.from[f]}`) ? 30 : 0)
      if (nc < cost[f]) {
        cost[f] = nc
        prev[f] = e
        push(nc, f)
      }
    }
  }
  if (end < 0) return [from, to]
  const path = [to]
  for (let e = end; e >= 0; e = prev[e]) path.unshift(D.from[e])
  return path
}
