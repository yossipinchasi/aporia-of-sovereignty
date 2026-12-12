/**
 * The founder-phase engine. Every function is pure: (state, input) -> state.
 * The UI never mutates state directly, which keeps every playthrough
 * replayable from its seed and its sequence of inputs.
 */
import { ACTS, type Decision } from '../content/acts'
import { EVENTS } from '../content/events'
import { updateBeliefs } from './beliefs'
import { beginCitizen } from './citizen'
import { rngFor } from './rng'
import { applyDelta, clamp, initialState, type Delta } from './state'
import type { Allocation, GameState, LogEntry, Move, Pillar, WinterRound } from './types'

export const INQUIRIES_PER_DECISION = 2
export const WINTER_ROUNDS = 3
export const PILLARS: Pillar[] = ['watch', 'academy', 'market', 'archive']

export function newGame(name: string, seed: number): GameState {
  const s = initialState(name.trim() || 'Aletheia', seed)
  return updateBeliefs(log(s, 'era', 'founding', 'The Founding', `${s.name} is founded on the shore between the hills and the sea.`), 'init', 1)
}

export function currentAct(s: GameState) {
  return ACTS[s.founder.act]
}

export function currentDecision(s: GameState): Decision | null {
  const act = ACTS[s.founder.act]
  if (!act) return null
  return act.decisions[s.founder.step] ?? null
}

function log(s: GameState, kind: LogEntry['kind'], id: string, title: string, text: string): GameState {
  return { ...s, log: [...s.log, { era: s.founder.act, year: s.year, kind, id, title, text }] }
}

/* ---------- inquiries ---------- */

export function inquire(s: GameState, inquiryId: string): GameState {
  const d = currentDecision(s)
  if (!d || s.founder.stage !== 'counsel') return s
  if (s.founder.inquiries.includes(inquiryId)) return s
  if (s.founder.inquiries.length >= INQUIRIES_PER_DECISION) return s
  const q = d.inquiries.find((i) => i.id === inquiryId)
  if (!q) return s
  const next = { ...s, founder: { ...s.founder, inquiries: [...s.founder.inquiries, inquiryId] } }
  return log(next, 'inquiry', inquiryId, q.label, q.reveal(s))
}

/* ---------- decisions ---------- */

export function choose(s: GameState, optionId: string): GameState {
  const d = currentDecision(s)
  if (!d || s.founder.stage !== 'counsel' || d.kind === 'dilemma') return s
  const o = d.options.find((x) => x.id === optionId)
  if (!o) return s
  if (o.available && !o.available(s)) return s
  const consequence = o.consequence(s)
  let n: GameState = {
    ...s,
    inst: { ...s.inst, ...(o.inst ?? {}) },
    choices: { ...s.choices, [d.id]: o.id },
  }
  n = applyDelta(n, o.effect)
  n = updateBeliefs(n, `choose:${d.id}`, 0.35)
  n = { ...n, founder: { ...n.founder, stage: 'consequence', lastOption: o.id } }
  return log(n, 'decision', d.id, `${d.title}: ${o.label}`, consequence)
}

/** After reading a consequence (or finishing the winter), move on. */
export function proceed(s: GameState): GameState {
  if (s.founder.stage !== 'consequence') return s
  const act = currentAct(s)
  const step = s.founder.step + 1
  if (step >= act.decisions.length) {
    return { ...s, founder: { ...s.founder, step, stage: 'allocate', inquiries: [], lastOption: null } }
  }
  return { ...s, founder: { ...s.founder, step, stage: 'counsel', inquiries: [], lastOption: null } }
}

/* ---------- the winter dilemma (Act III) ---------- */

export const WINTER_PAYOFF = {
  keepBonus: 2,
  perOtherSharer: 1.5,
}

function winterAI(s: GameState, who: 'river' | 'harbour', round: number): Move {
  const r = rngFor(s.seed, `winter:${who}:${round}`)
  const prev = s.winter[round - 1]
  if (!prev) {
    // First month: dispositions shaped by earlier history.
    if (who === 'river') return s.culture.cohesion + r() * 40 > 70 ? 'share' : 'keep'
    return s.inst.charter !== 'houses' && r() > 0.45 ? 'share' : 'keep'
  }
  const sharers = [prev.highlands, prev.river, prev.harbour].filter((m) => m === 'share').length
  const mine = prev[who]
  const betrayed = mine === 'share' && sharers < 3
  if (betrayed) return 'keep'
  if (sharers >= 2) return r() > 0.25 ? 'share' : 'keep'
  return r() > 0.85 ? 'share' : 'keep'
}

export function winterMove(s: GameState, move: Move): GameState {
  const d = currentDecision(s)
  if (!d || d.kind !== 'dilemma' || s.founder.stage !== 'counsel') return s
  const round = s.winter.length
  if (round >= WINTER_ROUNDS) return s
  const river = winterAI(s, 'river', round)
  const harbour = winterAI(s, 'harbour', round)
  const moves = { highlands: move, river, harbour }
  const sharers = Object.values(moves).filter((m) => m === 'share').length
  const pay = (m: Move) => (m === 'keep' ? WINTER_PAYOFF.keepBonus : 0) + WINTER_PAYOFF.perOtherSharer * (sharers - (m === 'share' ? 1 : 0))
  const payoff = { highlands: pay(move), river: pay(river), harbour: pay(harbour) }
  let raid: WinterRound['raid']
  if (sharers === 3) raid = 'repelled'
  else if (sharers === 0) raid = 'everywhere'
  else {
    // raiders strike the district left most alone: a lone sharer has emptied its own stores
    const lone = (Object.entries(moves) as [keyof typeof moves, Move][]).find(([, m]) => (sharers === 1 ? m === 'share' : m === 'keep'))
    raid = lone ? lone[0] : 'everywhere'
  }
  const rec: WinterRound = { ...moves, raid, payoff }
  let n: GameState = { ...s, winter: [...s.winter, rec] }
  const loss: Delta =
    raid === 'repelled'
      ? { actual: { security: 3, threat: -3 }, culture: { cohesion: 2 } }
      : raid === 'everywhere'
        ? { actual: { security: -5, prosperity: -3, threat: 4 }, culture: { cohesion: -2 } }
        : { actual: { security: -3, prosperity: -2, threat: 2 } }
  n = applyDelta(n, loss)
  if (n.winter.length >= WINTER_ROUNDS) {
    const moves = n.winter.map((w) => w.highlands).join(',')
    const repelled = n.winter.filter((w) => w.raid === 'repelled').length
    n = { ...n, choices: { ...n.choices, winter: moves }, founder: { ...n.founder, stage: 'consequence', lastOption: moves } }
    n = updateBeliefs(n, 'winter', 0.4)
    n = log(
      n,
      'decision',
      'winter',
      'The Long Winter',
      repelled === WINTER_ROUNDS
        ? 'For three months the districts shared, against the odds, and the raiders found no gaps. Everyone also remembers how close it came to failing.'
        : `In ${WINTER_ROUNDS - repelled} of ${WINTER_ROUNDS} months at least one district kept its grain and watchmen, and the raiders found the gaps. Each district acted reasonably, and together they lost the winter.`,
    )
  }
  return n
}

/* ---------- treasury allocation ---------- */

export function budgetFor(s: GameState): number {
  return clamp(4 + Math.round(s.actual.prosperity / 25), 4, 8)
}

export function allocationDelta(s: GameState, a: Allocation): Delta {
  const d: Required<Pick<Delta, 'actual' | 'culture'>> = { actual: {}, culture: {} }
  const add = (obj: Record<string, number | undefined>, k: string, v: number) => {
    obj[k] = (obj[k] ?? 0) + v
  }
  add(d.actual, 'security', a.watch * 2.5)
  add(d.actual, 'capacity', a.watch * 1.2)
  add(d.actual, 'concentration', a.watch * 0.8)
  add(d.actual, 'threat', -a.watch * 1)
  add(d.actual, 'education', a.academy * 3)
  if (s.inst.academy === 'civic') add(d.culture, 'cohesion', a.academy * 1.2)
  if (s.inst.academy === 'open') {
    add(d.culture, 'inquiry', a.academy * 1.2)
    add(d.culture, 'diversity', a.academy * 0.8)
  }
  if (s.inst.academy === 'disputation') {
    add(d.culture, 'inquiry', a.academy * 0.6)
    add(d.culture, 'cohesion', a.academy * 0.6)
  }
  add(d.actual, 'prosperity', a.market * 3)
  add(d.actual, 'equity', s.inst.charter === 'houses' ? -a.market * 0.6 : a.market * 0.3)
  add(d.actual, 'records', a.archive * 3.5)
  // neglect: what is not maintained decays across a generation
  if (a.archive === 0) add(d.actual, 'records', -5)
  if (a.academy === 0) add(d.actual, 'education', -4)
  if (a.watch === 0) add(d.actual, 'security', -3)
  if (a.market === 0) add(d.actual, 'prosperity', -3)
  return d
}

export function allocate(s: GameState, a: Allocation): GameState {
  if (s.founder.stage !== 'allocate') return s
  const total = PILLARS.reduce((t, p) => t + Math.max(0, Math.floor(a[p] ?? 0)), 0)
  if (total !== budgetFor(s)) return s
  let n = applyDelta(s, allocationDelta(s, a))
  n = { ...n, allocations: [...n.allocations, a] }
  n = log(
    n,
    'allocation',
    `alloc-${s.founder.act}`,
    'The Treasury',
    `Funds were divided: Watch ${a.watch}, Academy ${a.academy}, Market ${a.market}, Records ${a.archive}.`,
  )
  return runInterlude(n)
}

/* ---------- generational interludes ---------- */

export function runInterlude(s: GameState): GameState {
  const act = s.founder.act
  const fired: string[] = []
  let n = s
  for (const ev of EVENTS) {
    if (ev.after !== act || n.fired.includes(ev.id)) continue
    if (!ev.when(n)) continue
    const text = ev.text(n)
    n = applyDelta(n, ev.effect(n))
    n = { ...n, fired: [...n.fired, ev.id] }
    n = log(n, 'event', ev.id, ev.title, text)
    fired.push(ev.id)
  }
  // a generation of ordinary life: the city grows and its institutions settle
  n = applyDelta(n, { actual: { prosperity: 7, stability: 5, capacity: 3, education: 2 } })
  // time passes: beliefs settle over a generation
  const nextYear = ACTS[act + 1]?.year ?? 101
  n = { ...n, year: nextYear }
  n = updateBeliefs(n, `era:${act}:a`, 0.6)
  n = updateBeliefs(n, `era:${act}:b`, 0.6)
  return { ...n, founder: { ...n.founder, stage: 'interlude', interlude: fired } }
}

export function endInterlude(s: GameState): GameState {
  if (s.founder.stage !== 'interlude') return s
  const nextAct = s.founder.act + 1
  if (nextAct >= ACTS.length) {
    const n = log({ ...s, phase: 'reversal' }, 'era', 'reversal', 'The Founder’s Era Ends', 'The founder’s generation passes. The city continues.')
    return beginCitizen(n)
  }
  const a = ACTS[nextAct]
  const n = { ...s, founder: { act: nextAct, step: 0, stage: 'counsel' as const, inquiries: [], lastOption: null, interlude: [] } }
  return log(n, 'era', a.id, `Act ${a.numeral}: ${a.title}`, a.intro(n))
}

/* ---------- presets (used by demo mode and tests) ---------- */

export interface Strategy {
  id: string
  label: string
  description: string
  choices: Record<string, string>
  winter: Move[]
  allocation: (s: GameState, act: number) => Allocation
}

function spread(s: GameState, weights: Allocation): Allocation {
  const b = budgetFor(s)
  const total = PILLARS.reduce((t, p) => t + weights[p], 0)
  const out = { watch: 0, academy: 0, market: 0, archive: 0 } as Allocation
  let used = 0
  for (const p of PILLARS) {
    out[p] = Math.floor((weights[p] / total) * b)
    used += out[p]
  }
  const order = [...PILLARS].sort((x, y) => weights[y] - weights[x])
  let i = 0
  while (used < b) {
    out[order[i % order.length]]++
    used++
    i++
  }
  return out
}

export const STRATEGIES: Strategy[] = [
  {
    id: 'unity',
    label: 'Unity and Security',
    description: 'Guardians, a common curriculum, a sacred founding story, sealed records, a Protector with standing powers.',
    choices: { rule: 'guardians', academy: 'civic', story: 'sacred', charter: 'balance', granary: 'managed', records: 'sealed', sovereign: 'protector', court: 'none', oversight: 'internal', remedy: 'petition' },
    winter: ['share', 'keep', 'keep'],
    allocation: (s) => spread(s, { watch: 4, academy: 2, market: 2, archive: 0 }),
  },
  {
    id: 'open',
    label: 'Inquiry and Accountability',
    description: 'An assembly, open schools, the records rather than the Tale, an open archive, a League, an independent tribunal, public inquiry, recall.',
    choices: { rule: 'assembly', academy: 'open', story: 'open', charter: 'people', granary: 'disclosed', records: 'open', sovereign: 'league', court: 'independent', oversight: 'public', remedy: 'recall' },
    winter: ['share', 'share', 'share'],
    allocation: (s) => spread(s, { watch: 1, academy: 3, market: 1, archive: 3 }),
  },
  {
    id: 'mixed',
    label: 'Mixed Constitution',
    description: 'Elected magistrates, a civic core with disputation, a framed founding story, a state archive, a High Council, an independent tribunal, judicial review.',
    choices: { rule: 'mixed', academy: 'disputation', story: 'framed', charter: 'balance', granary: 'quiet', records: 'state', sovereign: 'council', court: 'independent', oversight: 'tribunal', remedy: 'review' },
    winter: ['share', 'share', 'keep'],
    allocation: (s) => spread(s, { watch: 2, academy: 2, market: 2, archive: 2 }),
  },
  {
    id: 'rights',
    label: 'Rights without Records',
    description: 'Extensive rights of participation and recall, but a common curriculum, a free press instead of an archive, and amnesty for the past.',
    choices: { rule: 'assembly', academy: 'civic', story: 'sacred', charter: 'people', granary: 'managed', records: 'broadsheets', sovereign: 'council', court: 'subordinate', oversight: 'amnesty', remedy: 'recall' },
    winter: ['keep', 'keep', 'share'],
    allocation: (s) => spread(s, { watch: 2, academy: 2, market: 3, archive: 0 }),
  },
  {
    id: 'records',
    label: 'Records without Remedies',
    description: 'An open archive and open schools, but a Protector whose word is final, and petition as the only remedy.',
    choices: { rule: 'guardians', academy: 'open', story: 'framed', charter: 'houses', granary: 'disclosed', records: 'open', sovereign: 'protector', court: 'none', oversight: 'public', remedy: 'petition' },
    winter: ['share', 'keep', 'share'],
    allocation: (s) => spread(s, { watch: 2, academy: 2, market: 1, archive: 3 }),
  },
]

/** Play a strategy through the whole founder phase, using the same code paths as the UI. */
export function playStrategy(name: string, seed: number, strat: Strategy, inquiriesToo = false): GameState {
  let s = newGame(name, seed)
  let guard = 0
  while (s.phase === 'founder' && guard++ < 200) {
    const f = s.founder
    if (f.stage === 'counsel') {
      const d = currentDecision(s)!
      if (inquiriesToo) for (const q of d.inquiries.slice(0, INQUIRIES_PER_DECISION)) s = inquire(s, q.id)
      if (d.kind === 'dilemma') s = winterMove(s, strat.winter[s.winter.length] ?? 'keep')
      else s = choose(s, strat.choices[d.id])
    } else if (f.stage === 'consequence') s = proceed(s)
    else if (f.stage === 'allocate') s = allocate(s, strat.allocation(s, f.act))
    else if (f.stage === 'interlude') s = endInterlude(s)
  }
  return s
}
