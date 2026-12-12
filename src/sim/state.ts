import type { Actual, Culture, GameState, Group, GroupId, Perceived } from './types'

export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v))
export const round = (v: number) => Math.round(v * 10) / 10

export const GROUP_NAMES: Record<GroupId, string> = {
  workers: 'Workers & ferrymen',
  merchants: 'Merchants',
  educators: 'Teachers',
  officials: 'Officials',
  watch: 'The Watch',
  houses: 'The Great Houses',
  associations: 'Guilds & associations',
  scholars: 'Independent scholars',
}

function group(
  id: GroupId,
  weight: number,
  access: number,
  trust: number,
  voice: number,
  dependence: number,
): Group {
  return { id, name: GROUP_NAMES[id], weight, access, trust, belief: trust, voice, dependence, frame: 'mixed' }
}

export function initialState(name: string, seed: number): GameState {
  const actual: Actual = {
    security: 30,
    prosperity: 30,
    equity: 55,
    stability: 25,
    concentration: 30,
    corruption: 15,
    education: 20,
    records: 10,
    capacity: 20,
    threat: 45,
  }
  const culture: Culture = {
    inquiry: 40,
    cohesion: 30,
    diversity: 45,
    participation: 40,
    dependence: 35,
  }
  const perceived: Perceived = {
    security: 30,
    prosperity: 30,
    trust: 45,
    fairness: 50,
    institutions: 35,
    awareness: 10,
    infoConfidence: 40,
  }
  const groups: Group[] = [
    group('workers', 0.34, 0.35, 45, 40, 50),
    group('merchants', 0.14, 0.5, 45, 50, 35),
    group('educators', 0.07, 0.55, 50, 45, 40),
    group('officials', 0.06, 0.8, 60, 50, 70),
    group('watch', 0.07, 0.6, 55, 35, 75),
    group('houses', 0.04, 0.7, 40, 60, 15),
    group('associations', 0.2, 0.4, 45, 55, 35),
    group('scholars', 0.08, 0.55, 40, 60, 20),
  ]
  return {
    version: 3,
    seed,
    name,
    year: 1,
    actual,
    perceived,
    culture,
    inst: {
      rule: null,
      academy: null,
      story: null,
      charter: null,
      granary: null,
      records: null,
      sovereign: null,
      court: null,
      oversight: null,
      emergency: null,
      remedy: null,
    },
    groups,
    choices: {},
    allocations: [],
    winter: [],
    fired: [],
    log: [],
    founder: { act: 0, step: 0, stage: 'counsel', inquiries: [], lastOption: null, interlude: [] },
    phase: 'founder',
    citizen: null,
  }
}

export interface Delta {
  actual?: Partial<Actual>
  culture?: Partial<Culture>
  perceived?: Partial<Perceived>
  groups?: Partial<Record<GroupId, Partial<Pick<Group, 'trust' | 'belief' | 'voice' | 'dependence' | 'access'>>>>
}

/**
 * Diminishing returns near the bounds: institutions can push a quantity
 * toward an extreme, but each step there costs more. Keeps the model from
 * saturating at 0 or 100.
 */
export function soft(v: number, d: number): number {
  if (d === 0) return v
  const room = d > 0 ? 100 - v : v
  const f = Math.min(1, Math.max(0.15, room / 45))
  return clamp(v + d * f)
}

/** Apply additive deltas, softly clamped. Pure: returns a new state. */
export function applyDelta(s: GameState, d: Delta, scale = 1): GameState {
  const actual = { ...s.actual }
  for (const [k, v] of Object.entries(d.actual ?? {})) {
    const key = k as keyof Actual
    actual[key] = soft(actual[key], (v as number) * scale)
  }
  const culture = { ...s.culture }
  for (const [k, v] of Object.entries(d.culture ?? {})) {
    const key = k as keyof Culture
    culture[key] = soft(culture[key], (v as number) * scale)
  }
  const perceived = { ...s.perceived }
  for (const [k, v] of Object.entries(d.perceived ?? {})) {
    const key = k as keyof Perceived
    perceived[key] = soft(perceived[key], (v as number) * scale)
  }
  const groups = s.groups.map((g) => {
    const gd = d.groups?.[g.id]
    if (!gd) return g
    const n = { ...g }
    if (gd.trust) n.trust = soft(n.trust, gd.trust * scale)
    if (gd.belief) n.belief = soft(n.belief, gd.belief * scale)
    if (gd.voice) n.voice = soft(n.voice, gd.voice * scale)
    if (gd.dependence) n.dependence = soft(n.dependence, gd.dependence * scale)
    if (gd.access) n.access = clamp(n.access + gd.access * scale, 0.05, 0.98)
    return n
  })
  return { ...s, actual, culture, perceived, groups }
}
