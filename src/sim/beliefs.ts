/**
 * The population and belief model.
 *
 * Citizens do not see Layer A (actual conditions). Each group perceives a
 * mixture of what actually happens to it and what is officially reported,
 * weighted by its practical access to information. Education determines
 * the frame through which a group reads authority. This is a deliberately
 * simple model of a philosophical claim: belief about authority is shaped
 * by the conditions that authority helps establish.
 */
import { rngFor } from './rng'
import { clamp } from './state'
import type { GameState, Group, Perceived } from './types'

/** How much official accounts flatter the government. */
export function officialSpin(s: GameState): number {
  const i = s.inst
  let spin = 4 + s.actual.concentration * 0.08
  if (i.granary === 'managed') spin += 14
  if (i.granary === 'quiet') spin += 5
  if (i.records === 'sealed') spin += 10
  if (i.records === 'state') spin += 4
  if (i.records === 'open') spin -= 5
  if (i.story === 'sacred') spin += 7
  if (i.story === 'framed') spin += 3
  if (i.oversight === 'internal') spin += 8
  if (i.oversight === 'amnesty') spin += 5
  if (i.emergency === 'standing') spin += 4
  return clamp(spin, 0, 45)
}

/** Multiplier on every group's practical access to accurate information. */
export function infoMultiplier(s: GameState): number {
  const i = s.inst
  let m = 0
  if (i.records === 'open') m += 0.22
  if (i.records === 'state') m += 0.06
  if (i.records === 'sealed') m -= 0.18
  if (i.records === 'broadsheets') m += 0.12
  if (i.oversight === 'public') m += 0.1
  if (i.oversight === 'tribunal') m += 0.05
  m += (s.actual.records - 40) / 400
  m += (s.culture.inquiry - 50) / 300
  return m
}

export function frameFor(s: GameState, g: Group): Group['frame'] {
  switch (s.inst.academy) {
    case 'civic':
      return g.id === 'scholars' ? 'critical' : 'civic'
    case 'open':
      return ['educators', 'scholars', 'associations', 'merchants'].includes(g.id) ? 'critical' : 'mixed'
    case 'disputation':
      return g.id === 'scholars' ? 'critical' : 'mixed'
    default:
      return 'mixed'
  }
}

/** How well a group's interests are actually served (0–100). */
export function satisfaction(s: GameState, g: Group): number {
  const a = s.actual
  const c = s.culture
  switch (g.id) {
    case 'workers':
      return 0.4 * a.equity + 0.3 * a.prosperity + 0.3 * a.security
    case 'merchants':
      return 0.5 * a.prosperity + 0.3 * a.stability + 0.2 * (100 - a.corruption)
    case 'educators':
      return 0.4 * a.education + 0.3 * c.inquiry + 0.3 * a.stability
    case 'officials':
      return 0.5 * a.capacity + 0.3 * a.concentration + 0.2 * a.stability
    case 'watch':
      return 0.4 * a.security + 0.4 * a.capacity + 0.2 * a.concentration
    case 'houses':
      return 0.5 * a.prosperity + 0.3 * (100 - a.equity) + 0.2 * a.stability
    case 'associations':
      return 0.4 * c.participation + 0.3 * a.equity + 0.3 * a.prosperity
    case 'scholars':
      return 0.4 * c.inquiry + 0.3 * a.records + 0.3 * (100 - a.concentration)
  }
}

export interface GroupView {
  id: Group['id']
  name: string
  access: number
  perceivedSecurity: number
  perceivedProsperity: number
  perceivedFairness: number
  awareness: number
  frame: Group['frame']
}

/** Recompute group beliefs and the aggregate perceived layer. */
export function updateBeliefs(s: GameState, label: string, rate = 0.5): GameState {
  const r = rngFor(s.seed, 'beliefs:' + label)
  const spin = officialSpin(s)
  const mult = infoMultiplier(s)
  const noisy = s.inst.records === 'broadsheets'
  const concealment = clamp(spin / 45, 0, 0.9)
  const a = s.actual

  const views: GroupView[] = []
  const groups = s.groups.map((g) => {
    const frame = frameFor(s, g)
    const acc = clamp(g.access * (1 + mult), 0.05, 0.97)
    const noise = () => (noisy ? (r() - 0.5) * 24 : (r() - 0.5) * 6)
    const mix = (actual: number, reported: number) => clamp(acc * actual + (1 - acc) * reported + noise())
    const pSec = mix(a.security, a.security + spin)
    const pPros = mix(a.prosperity, a.prosperity + spin * 0.8)
    const pFair = mix(a.equity, a.equity + spin * 0.6)
    const frameAware = frame === 'critical' ? 1.25 : frame === 'civic' ? 0.65 : 1
    const aware = clamp(a.corruption * (1 - concealment * (1 - acc)) * acc * frameAware * 1.6)
    views.push({ id: g.id, name: g.name, access: acc, perceivedSecurity: pSec, perceivedProsperity: pPros, perceivedFairness: pFair, awareness: aware, frame })

    const sat = satisfaction(s, g)
    const cohesionPull = frame === 'civic' ? s.culture.cohesion : frame === 'mixed' ? 45 + s.culture.cohesion * 0.15 : 40
    const trustTarget = clamp(0.4 * sat + 0.2 * pSec + 0.1 * pFair + 0.25 * cohesionPull - 0.45 * aware + 10)
    const trust = clamp(g.trust + (trustTarget - g.trust) * rate)
    const beliefTarget = clamp(trust - aware * 0.3 + (frame === 'civic' ? 8 : frame === 'critical' ? -6 : 0))
    const belief = clamp(g.belief + (beliefTarget - g.belief) * rate)
    return { ...g, trust, belief, frame }
  })

  const w = (f: (v: GroupView, g: Group) => number) =>
    groups.reduce((sum, g, idx) => sum + g.weight * f(views[idx], g), 0) / groups.reduce((t, g) => t + g.weight, 0)

  const infoConf = w((v, g) => {
    if (v.frame === 'civic') return 45 + s.culture.cohesion * 0.4 - v.awareness * 0.2
    let base = 25 + a.records * 0.35 + (s.inst.records === 'open' ? 15 : 0)
    if (noisy) base -= 18
    if (g.id === 'scholars') base -= 5
    return base - v.awareness * 0.15
  })

  const perceived: Perceived = {
    security: w((v) => v.perceivedSecurity),
    prosperity: w((v) => v.perceivedProsperity),
    fairness: w((v) => v.perceivedFairness),
    trust: w((_, g) => g.trust),
    institutions: w((_, g) => g.belief),
    awareness: w((v) => v.awareness),
    infoConfidence: clamp(infoConf),
  }
  return { ...s, groups, perceived }
}

/** Group-level views, used by the founder's ledger and the revelation. */
export function groupViews(s: GameState): GroupView[] {
  const spin = officialSpin(s)
  const mult = infoMultiplier(s)
  const concealment = clamp(spin / 45, 0, 0.9)
  return s.groups.map((g) => {
    const frame = frameFor(s, g)
    const acc = clamp(g.access * (1 + mult), 0.05, 0.97)
    const mix = (actual: number, reported: number) => clamp(acc * actual + (1 - acc) * reported)
    const frameAware = frame === 'critical' ? 1.25 : frame === 'civic' ? 0.65 : 1
    return {
      id: g.id,
      name: g.name,
      access: acc,
      perceivedSecurity: mix(s.actual.security, s.actual.security + spin),
      perceivedProsperity: mix(s.actual.prosperity, s.actual.prosperity + spin * 0.8),
      perceivedFairness: mix(s.actual.equity, s.actual.equity + spin * 0.6),
      awareness: clamp(s.actual.corruption * (1 - concealment * (1 - acc)) * acc * frameAware * 1.6),
      frame,
    }
  })
}
