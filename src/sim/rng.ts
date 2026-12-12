/** Small seeded PRNG (mulberry32) so that every playthrough is reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Derive a stable sub-seed for a named purpose so streams never collide. */
export function subSeed(seed: number, label: string): number {
  let h = 2166136261 ^ seed
  for (let i = 0; i < label.length; i++) {
    h ^= label.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function rngFor(seed: number, label: string) {
  return mulberry32(subSeed(seed, label))
}

/** Weighted choice with a seeded stream. */
export function weightedPick<T extends string>(weights: Record<T, number>, r: () => number): T {
  const entries = Object.entries(weights) as [T, number][]
  const total = entries.reduce((s, [, w]) => s + Math.max(0, w), 0)
  let x = r() * total
  for (const [k, w] of entries) {
    x -= Math.max(0, w)
    if (x <= 0) return k
  }
  return entries[entries.length - 1][0]
}

export function hashName(name: string): number {
  return subSeed(0x9e3779b9, name.trim().toLowerCase() || 'unnamed')
}
