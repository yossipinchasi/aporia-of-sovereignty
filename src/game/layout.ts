/**
 * The physical city: where everything is, what is solid, and how to walk
 * between places. Pure data and geometry, no rendering.
 *
 * Coordinates: x runs west → east (the sea is east), z runs north → south.
 * One unit is roughly one metre.
 */
import { mulberry32 } from '../sim/rng'
import type { GameState } from '../sim/types'

export type V2 = [number, number]
export interface Rect {
  x: number
  z: number
  w: number
  d: number
}

/* ---------- the fixed plan ---------- */

export const SQUARE: V2 = [0, 0]
export const SEA_X = 60

export interface PlaceDef {
  id: string
  /** footprint of the main structure (solid) */
  rect?: Rect
  /** where a visitor stands to interact */
  door: V2
  /** a point the camera looks at in cinematics */
  focus: V2
}

export const PLACES: Record<string, PlaceDef> = {
  hall: { id: 'hall', rect: { x: 0, z: -13, w: 15, d: 9 }, door: [0, -6.2], focus: [0, -13] },
  academy: { id: 'academy', rect: { x: -33, z: -24, w: 14, d: 9 }, door: [-33, -17.5], focus: [-33, -24] },
  stones: { id: 'stones', door: [-22, -14], focus: [-22, -17] },
  watch: { id: 'watch', rect: { x: -48, z: 0, w: 9, d: 10 }, door: [-41.8, 0], focus: [-48, 0] },
  granary: { id: 'granary', rect: { x: -30, z: 9, w: 9, d: 7 }, door: [-30, 14.2], focus: [-30, 9] },
  market: { id: 'market', door: [22, -12], focus: [22, -17] },
  tribunal: { id: 'tribunal', rect: { x: 33, z: 4, w: 10, d: 8 }, door: [26.6, 4], focus: [33, 4] },
  archive: { id: 'archive', rect: { x: 14, z: 11, w: 10, d: 7 }, door: [14, 6.3], focus: [14, 11] },
  harbour: { id: 'harbour', rect: { x: 51, z: -4, w: 8, d: 7 }, door: [45.6, -4], focus: [56, 0] },
  press: { id: 'press', rect: { x: 36, z: 38, w: 8, d: 6 }, door: [36, 33.8], focus: [36, 38] },
  assembly: { id: 'assembly', door: [2, 35.5], focus: [2, 43] },
  riverward: { id: 'riverward', rect: { x: -27, z: 44, w: 6, d: 5 }, door: [-27, 40.4], focus: [-27, 44] },
  walls: { id: 'walls', rect: { x: -62, z: -34, w: 6, d: 6 }, door: [-56.5, -30], focus: [-62, -34] },
  noticeboard: { id: 'noticeboard', door: [-21.5, 38.8], focus: [-23, 38] },
}

/** Display names; some depend on the institutions the founder chose. */
export function placeName(id: string, s: GameState): string {
  const i = s.inst
  switch (id) {
    case 'hall':
      return i.sovereign === 'protector' ? 'The Citadel' : i.sovereign === 'council' ? 'The Council House' : i.sovereign === 'league' ? 'The League Halls' : 'The Hall'
    case 'academy':
      return 'The Academy'
    case 'stones':
      return 'The Flood-Stones'
    case 'watch':
      return 'The Watch-house'
    case 'granary':
      return 'The Granary'
    case 'market':
      return 'The Market'
    case 'tribunal':
      return i.court === 'independent' ? 'The Tribunal' : i.court === 'subordinate' ? 'Court of the Sovereign' : i.court === 'none' ? 'The Empty Court' : 'An empty plot'
    case 'archive':
      return i.records === 'broadsheets' ? 'The Old Customs House' : 'The House of Records'
    case 'harbour':
      return i.charter === 'houses' ? 'House Keel’s Harbour Office' : i.charter === 'people' ? 'The Ferrymen’s Guildhall' : 'The Harbour Board'
    case 'press':
      return i.records === 'broadsheets' ? 'The Presses' : 'The City Gazette'
    case 'assembly':
      return 'The Assembly Square'
    case 'riverward':
      return 'Hal Pell’s house'
    case 'walls':
      return 'The Highland Gate'
    case 'noticeboard':
      return 'The notice board'
  }
  return id
}

/* ---------- water ---------- */

const RIVER: V2[] = [
  [-100, 24],
  [-60, 20],
  [-30, 23],
  [-8, 26],
  [16, 21.5],
  [40, 24],
  [70, 23],
]
export const RIVER_HALF = 3.6
export const BRIDGES: { x: number; w: number }[] = [
  { x: -20, w: 4.4 },
  { x: 8, w: 4.4 },
  { x: 38, w: 4.4 },
]
export const RIVER_POINTS = RIVER

export function riverZ(x: number): number {
  for (let k = 0; k < RIVER.length - 1; k++) {
    const [x0, z0] = RIVER[k]
    const [x1, z1] = RIVER[k + 1]
    if (x >= x0 && x <= x1) return z0 + ((x - x0) / (x1 - x0)) * (z1 - z0)
  }
  return RIVER[RIVER.length - 1][1]
}

export const PIERS: Rect[] = [
  { x: 67, z: -10, w: 14, d: 3 },
  { x: 67, z: 9, w: 14, d: 3 },
]

export function inRect(x: number, z: number, r: Rect, pad = 0) {
  return Math.abs(x - r.x) <= r.w / 2 + pad && Math.abs(z - r.z) <= r.d / 2 + pad
}

export function isWater(x: number, z: number): boolean {
  if (x > SEA_X + 0.6 * Math.sin(z * 0.2)) {
    return !PIERS.some((p) => inRect(x, z, p))
  }
  if (Math.abs(z - riverZ(x)) < RIVER_HALF) {
    return !BRIDGES.some((b) => Math.abs(x - b.x) < b.w / 2)
  }
  return false
}

/* ---------- roads ---------- */

export const ROADS: V2[][] = [
  [[0, 0], [0, -6]],
  [[0, 0], [-14, -6], [-24, -12], [-33, -17]],
  [[-14, -6], [-30, -2], [-41, 0]],
  [[-14, -6], [-24, 4], [-30, 13]],
  [[0, 0], [12, -6], [22, -12]],
  [[0, 0], [16, 2], [27, 4], [44, -2], [58, -2]],
  [[0, 0], [8, 4], [8, 30], [2, 35]],
  [[-24, 4], [-20, 12], [-20, 34], [-26, 40]],
  [[-20, 34], [-8, 36], [2, 36]],
  [[27, 4], [38, 12], [38, 34]],
  [[-33, -17], [-46, -24], [-56, -30]],
  [[22, -12], [40, -10], [58, -10]],
]
export const ROAD_HALF = 2

function distToSeg(px: number, pz: number, a: V2, b: V2) {
  const dx = b[0] - a[0]
  const dz = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  const x = a[0] + t * dx - px
  const z = a[1] + t * dz - pz
  return Math.sqrt(x * x + z * z)
}

export function nearRoad(x: number, z: number, pad: number) {
  for (const r of ROADS) for (let k = 0; k < r.length - 1; k++) if (distToSeg(x, z, r[k], r[k + 1]) < ROAD_HALF + pad) return true
  return false
}

/* ---------- plazas and keep-outs ---------- */

export const PLAZAS: { c: V2; r: number }[] = [
  { c: [0, 0], r: 11 },
  { c: [22, -17], r: 9 },
  { c: [2, 43], r: 9.5 },
]

function nearPlaza(x: number, z: number, pad: number) {
  return PLAZAS.some((p) => Math.hypot(x - p.c[0], z - p.c[1]) < p.r + pad)
}

function nearPlace(x: number, z: number, pad: number) {
  for (const p of Object.values(PLACES)) {
    if (p.rect && inRect(x, z, p.rect, pad + 2)) return true
    if (Math.hypot(x - p.door[0], z - p.door[1]) < pad + 3) return true
  }
  return false
}

/* ---------- houses: the city grows across generations ---------- */

export interface House {
  x: number
  z: number
  w: number
  d: number
  h: number
  rot: 0 | 1
  /** growth level at which this house exists (0 = founding) */
  level: number
  hue: number
  district: string
}

const DISTRICTS: { id: string; x0: number; x1: number; z0: number; z1: number; n: number }[] = [
  { id: 'old', x0: -24, x1: 20, z0: -54, z1: -22, n: 34 },
  { id: 'market', x0: 6, x1: 44, z0: -52, z1: -26, n: 26 },
  { id: 'highlands', x0: -82, x1: -52, z0: -54, z1: -12, n: 18 },
  { id: 'west', x0: -78, x1: -40, z0: -10, z1: 16, n: 12 },
  { id: 'river', x0: -70, x1: -8, z0: 30, z1: 60, n: 38 },
  { id: 'harbour', x0: 16, x1: 57, z0: 28, z1: 60, n: 30 },
  { id: 'quay', x0: 38, x1: 57, z0: -40, z1: -14, n: 12 },
  { id: 'centre', x0: -12, x1: 28, z0: -4, z1: 18, n: 10 },
]

let HOUSES_CACHE: House[] | null = null
export function allHouses(): House[] {
  if (HOUSES_CACHE) return HOUSES_CACHE
  const rng = mulberry32(1789)
  const out: House[] = []
  for (const d of DISTRICTS) {
    let tries = 0
    let made = 0
    while (made < d.n && tries < 4000) {
      tries++
      const rot = rng() < 0.5 ? 0 : 1
      const w = 3.6 + rng() * 2.6
      const dd = 3.4 + rng() * 2.2
      const x = d.x0 + rng() * (d.x1 - d.x0)
      const z = d.z0 + rng() * (d.z1 - d.z0)
      const ww = rot ? dd : w
      const zz = rot ? w : dd
      const r = Math.max(ww, zz) / 2
      if (isWater(x, z) || isWater(x + ww / 2 + 1, z) || isWater(x - ww / 2 - 1, z) || isWater(x, z + zz / 2 + 1) || isWater(x, z - zz / 2 - 1)) continue
      if (Math.abs(z - riverZ(x)) < RIVER_HALF + r + 2) continue
      if (x > SEA_X - 3 - r) continue
      if (nearRoad(x, z, r + 0.8) || nearPlaza(x, z, r + 1) || nearPlace(x, z, r + 1)) continue
      if (out.some((o) => Math.abs(o.x - x) < (o.rot ? o.d : o.w) / 2 + ww / 2 + 1.4 && Math.abs(o.z - z) < (o.rot ? o.w : o.d) / 2 + zz / 2 + 1.4)) continue
      // central districts are settled first; outer ones fill in over the generations
      const centrality = Math.hypot(x, z) / 70
      const level = Math.min(4, Math.floor(centrality * 3 + rng() * 2.2))
      out.push({ x, z, w, d: dd, h: 2.6 + rng() * 2.2, rot: rot as 0 | 1, level, hue: rng(), district: d.id })
      made++
    }
  }
  HOUSES_CACHE = out
  return out
}

/** How far the city has grown: 0 at founding, up to 4 by the citizen's day. */
export function growth(s: GameState): number {
  if (s.phase !== 'founder') return 4
  const base = s.founder.act + (s.founder.stage === 'interlude' ? 1 : 0)
  return Math.min(4, base + (s.actual.prosperity > 60 ? 1 : 0))
}

export function houseRect(h: House): Rect {
  return { x: h.x, z: h.z, w: h.rot ? h.d : h.w, d: h.rot ? h.w : h.d }
}

/* ---------- other solid things ---------- */

export interface Prop {
  kind: 'olive' | 'cypress' | 'well' | 'statue' | 'crates' | 'lamp' | 'cart'
  x: number
  z: number
  r: number
  rot: number
}

let PROPS_CACHE: Prop[] | null = null
export function props(): Prop[] {
  if (PROPS_CACHE) return PROPS_CACHE
  const rng = mulberry32(415)
  const out: Prop[] = [
    { kind: 'well', x: -5, z: 4, r: 1.1, rot: 0 },
    { kind: 'crates', x: 55, z: 6, r: 1.2, rot: 0.3 },
    { kind: 'crates', x: 56.5, z: -12, r: 1.2, rot: 1.1 },
    { kind: 'cart', x: 47, z: 8, r: 1.4, rot: 0.6 },
    { kind: 'cart', x: -24, z: 12, r: 1.4, rot: 2.1 },
  ]
  for (const [x, z] of [
    [6, -4], [-6, -4], [6, 6], [-6, 6], [-14, 36], [14, 36], [-9, -10], [9, -10],
    [-26, 34], [30, 0], [-38, -16], [-28, -16], [44, -6], [20, 14], [-36, 14],
  ] as V2[])
    out.push({ kind: 'lamp', x, z, r: 0.3, rot: 0 })
  let n = 0
  let tries = 0
  while (n < 150 && tries < 6000) {
    tries++
    const x = -95 + rng() * 150
    const z = -64 + rng() * 128
    if (isWater(x, z) || x > SEA_X - 3) continue
    if (Math.abs(z - riverZ(x)) < RIVER_HALF + 1.2) continue
    if (nearRoad(x, z, 1.4) || nearPlaza(x, z, 1.5) || nearPlace(x, z, 1.5)) continue
    if (allHouses().some((h) => inRect(x, z, houseRect(h), 1.6))) continue
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 3)) continue
    const outer = x < -50 || z < -46 || z > 52 || Math.abs(z - riverZ(x)) < 9
    if (!outer && rng() < 0.6) continue
    out.push({ kind: rng() < 0.62 ? 'olive' : 'cypress', x, z, r: 0.7, rot: rng() * 6.28 })
    n++
  }
  PROPS_CACHE = out
  return out
}

/* ---------- walkability grid and pathfinding ---------- */

export const GRID = { x0: -98, z0: -66, cell: 0.5, nx: 0, nz: 0 }
GRID.nx = Math.ceil((84 - GRID.x0) / GRID.cell)
GRID.nz = Math.ceil((68 - GRID.z0) / GRID.cell)

export const BODY_R = 0.45

export interface Walk {
  blocked: Uint8Array
  sig: string
}

export function solids(s: GameState): Rect[] {
  const g = growth(s)
  const out: Rect[] = []
  for (const p of Object.values(PLACES)) if (p.rect) out.push(p.rect)
  for (const h of allHouses()) if (h.level <= g) out.push(houseRect(h))
  // market stalls
  for (const st of marketStalls(s)) out.push({ x: st.x, z: st.z, w: 2.4, d: 1.6 })
  // the assembly rostrum
  out.push({ x: 2, z: 46, w: 3, d: 2 })
  // flood-stones monument
  if (s.inst.story && s.inst.story !== 'shelved') out.push({ x: -22, z: -17.5, w: 4, d: 2.4 })
  return out
}

export function walkSig(s: GameState) {
  return `${growth(s)}|${marketStalls(s).length}|${s.inst.story ?? ''}`
}

export function marketStalls(s: GameState): { x: number; z: number; hue: number }[] {
  const n = s.phase === 'founder' && s.founder.act === 0 ? 4 : Math.min(12, 4 + Math.round(s.actual.prosperity / 10))
  const out: { x: number; z: number; hue: number }[] = []
  for (let k = 0; k < n; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.3
    const r = k % 2 ? 6.6 : 4.6
    out.push({ x: 22 + Math.cos(a) * r, z: -17 + Math.sin(a) * r * 0.8, hue: (k * 0.37) % 1 })
  }
  return out
}

export function buildWalk(s: GameState): Walk {
  const { nx, nz, cell, x0, z0 } = GRID
  const blocked = new Uint8Array(nx * nz)
  const rects = solids(s)
  const ps = props()
  for (let j = 0; j < nz; j++) {
    const z = z0 + (j + 0.5) * cell
    for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * cell
      let b = 0
      if (x < -86 || z < -56 || z > 63 || x > 82) b = 1
      else if (isWater(x, z)) b = 1
      else {
        for (const r of rects)
          if (inRect(x, z, r, BODY_R)) {
            b = 1
            break
          }
        if (!b)
          for (const p of ps)
            if ((x - p.x) * (x - p.x) + (z - p.z) * (z - p.z) < (p.r + BODY_R) * (p.r + BODY_R)) {
              b = 1
              break
            }
      }
      blocked[j * nx + i] = b
    }
  }
  return { blocked, sig: walkSig(s) }
}

export function cellOf(x: number, z: number): [number, number] {
  return [Math.floor((x - GRID.x0) / GRID.cell), Math.floor((z - GRID.z0) / GRID.cell)]
}

export function isBlocked(w: Walk, x: number, z: number) {
  const [i, j] = cellOf(x, z)
  if (i < 0 || j < 0 || i >= GRID.nx || j >= GRID.nz) return true
  return w.blocked[j * GRID.nx + i] === 1
}

/** Nearest walkable point to (x, z), searching outward. */
export function nearestFree(w: Walk, x: number, z: number): V2 {
  if (!isBlocked(w, x, z)) return [x, z]
  for (let r = 0.5; r < 12; r += 0.5)
    for (let a = 0; a < 16; a++) {
      const px = x + Math.cos((a / 16) * Math.PI * 2) * r
      const pz = z + Math.sin((a / 16) * Math.PI * 2) * r
      if (!isBlocked(w, px, pz)) return [px, pz]
    }
  return [x, z]
}

/** A* over the walk grid with 8-way moves; returns a smoothed list of waypoints. */
export function findPath(w: Walk, from: V2, to: V2): V2[] | null {
  const { nx, nz, cell, x0, z0 } = GRID
  const goal = nearestFree(w, to[0], to[1])
  const [si, sj] = cellOf(from[0], from[1])
  const [gi, gj] = cellOf(goal[0], goal[1])
  const N = nx * nz
  const start = sj * nx + si
  const target = gj * nx + gi
  if (start < 0 || start >= N || target < 0 || target >= N) return null
  const g = new Float32Array(N).fill(Infinity)
  const came = new Int32Array(N).fill(-1)
  const closed = new Uint8Array(N)
  // binary heap of [f, idx]
  const heapF: number[] = []
  const heapI: number[] = []
  const push = (f: number, i: number) => {
    heapF.push(f)
    heapI.push(i)
    let c = heapF.length - 1
    while (c > 0) {
      const p = (c - 1) >> 1
      if (heapF[p] <= heapF[c]) break
      ;[heapF[p], heapF[c]] = [heapF[c], heapF[p]]
      ;[heapI[p], heapI[c]] = [heapI[c], heapI[p]]
      c = p
    }
  }
  const pop = () => {
    const i = heapI[0]
    const lf = heapF.pop()!
    const li = heapI.pop()!
    if (heapF.length) {
      heapF[0] = lf
      heapI[0] = li
      let c = 0
      for (;;) {
        const l = c * 2 + 1
        const r = l + 1
        let m = c
        if (l < heapF.length && heapF[l] < heapF[m]) m = l
        if (r < heapF.length && heapF[r] < heapF[m]) m = r
        if (m === c) break
        ;[heapF[m], heapF[c]] = [heapF[c], heapF[m]]
        ;[heapI[m], heapI[c]] = [heapI[c], heapI[m]]
        c = m
      }
    }
    return i
  }
  const h = (i: number) => {
    const dx = Math.abs((i % nx) - gi)
    const dz = Math.abs(Math.floor(i / nx) - gj)
    return Math.max(dx, dz) + 0.414 * Math.min(dx, dz)
  }
  g[start] = 0
  push(h(start), start)
  let found = false
  let iter = 0
  while (heapF.length && iter++ < 400000) {
    const cur = pop()
    if (closed[cur]) continue
    if (cur === target) {
      found = true
      break
    }
    closed[cur] = 1
    const ci = cur % nx
    const cj = (cur - ci) / nx
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue
        const ni = ci + di
        const nj = cj + dj
        if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue
        const n = nj * nx + ni
        if (w.blocked[n] || closed[n]) continue
        if (di && dj && (w.blocked[cj * nx + ni] || w.blocked[nj * nx + ci])) continue
        const ng = g[cur] + (di && dj ? 1.414 : 1)
        if (ng < g[n]) {
          g[n] = ng
          came[n] = cur
          push(ng + h(n), n)
        }
      }
  }
  if (!found) return null
  const cells: V2[] = []
  for (let c = target; c !== -1; c = came[c]) cells.push([x0 + ((c % nx) + 0.5) * cell, z0 + (Math.floor(c / nx) + 0.5) * cell])
  cells.reverse()
  // string-pulling: keep a waypoint only when the straight line to the next is blocked
  const out: V2[] = []
  let anchor: V2 = from
  for (let k = 1; k < cells.length; k++) {
    if (!lineFree(w, anchor, cells[k])) {
      out.push(cells[k - 1])
      anchor = cells[k - 1]
    }
  }
  out.push(goal)
  return out
}

export function lineFree(w: Walk, a: V2, b: V2) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const n = Math.ceil(d / (GRID.cell * 0.5))
  for (let k = 1; k <= n; k++) {
    const t = k / n
    if (isBlocked(w, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false
  }
  return true
}
