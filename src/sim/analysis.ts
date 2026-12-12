/**
 * Builds "The Civilization You Created" from the actual record of play.
 * Nothing here is scored; everything is derived from state and traces.
 */
import { ACTS, findOption } from '../content/acts'
import {
  ACTIONS,
  JUDGMENT_LABEL,
  REALITY_LABEL,
  actionStatus,
  challengeMechanism,
  edictSupport,
  edictSupportByGroup,
  realityWeights,
  traces,
} from './citizen'
import type { GameState, Trace } from './types'

export const DECISION_THINKER: Record<string, 'Plato' | 'Machiavelli' | 'Hobbes' | 'Locke'> = {
  rule: 'Plato',
  academy: 'Plato',
  story: 'Plato',
  charter: 'Machiavelli',
  granary: 'Machiavelli',
  records: 'Machiavelli',
  winter: 'Hobbes',
  sovereign: 'Hobbes',
  court: 'Hobbes',
  oversight: 'Locke',
  remedy: 'Locke',
}

const REFLECT: Record<string, Record<string, string>> = {
  rule: {
    guardians: 'Close to Plato’s view that ruling needs knowledge. The test you faced was whether the governed could recognise that knowledge, which is a different capacity.',
    elders: 'Recognition came from familiarity rather than examined qualification. Plato’s idea of moderation comes at the same gap from the other side.',
    assembly: 'You grounded authority in participation. Plato would doubt that participation supplies knowledge, and Locke would see in it the people’s standing to judge.',
    mixed: 'You tried to require both qualification and recognition. The cost was contested elections and a less stable magistracy.',
  },
  academy: {
    civic: 'Close to the Republic’s emphasis on formation. It also illustrates the essay’s worry: the education that unites citizens shapes how they will later judge authority.',
    open: 'You moved away from Plato toward independent inquiry, trading civic cohesion for the means of judgment. In the citizen phase you had the tools. Whether you used them well is a separate question.',
    disputation: 'You tried to form citizens and also train them to argue against that formation. Whether the arguing was real or a ritual was left open.',
  },
  story: {
    sacred: 'Closest to Republic 414b–415d, though without Plato’s clause moving children between classes. Three generations later the Edict borrowed the story’s language, and the story raised public support for it.',
    framed: 'You kept the story and gave up its claim to be literally true. Cohesion was weaker, and so was the Edict’s ability to borrow the story’s authority.',
    open: 'You put documented history in place of the founding story. That favours checkability over unity, a trade Plato would probably have refused.',
    shelved: 'You left the story ungoverned. The city did not escape its founding myth; it ended up with many of them.',
  },
  charter: {
    people: 'In line with Machiavelli ch. IX: securing the people against domination by the great, at a cost in growth and in the great’s goodwill.',
    houses: 'You satisfied the great. Machiavelli warns that their aims are the harder to satisfy. Generations later, House Keel decided whether you could read the pilots’ logs.',
    balance: 'A bargain between the two humours. It is very Machiavellian in its prudence and unglamorous in its results.',
  },
  granary: {
    managed: 'The eye and the hand (ch. XVIII): the appearance was managed while the reality changed. The precedent lasted longer than the shortage.',
    disclosed: 'You chose the hand over the eye and paid for it in trust at the time. The rationing that followed was remembered as proof of honesty.',
    quiet: 'You delayed the truth rather than denying it. The city learned what the government meant by “repairs”.',
  },
  records: {
    open: 'You turned Machiavelli’s “few who touch” into many who can. It cost some secrecy and, at times, efficiency.',
    state: 'Faithful records under the government’s own discretion: the eye allowed to see what the hand chose to show.',
    sealed: 'Candour in council and silence toward the citizen. As a citizen, you found the archive closed.',
    broadsheets: 'Many eyes and no common ledger. Information was abundant and verification was scarce.',
  },
  sovereign: {
    protector: 'Hobbes’s solution in its most concentrated form. It was effective and protective, and it depended on one judgment.',
    council: 'An “Assembly of men” in Hobbes’s sense. Its decisions bound everyone. Whether its seats became prizes depended on who already held economic power.',
    league: 'You declined Hobbesian sovereignty, which he would say divides the sovereign power (ch. XXIX). Local judgment was kept, and so was part of the original dilemma.',
  },
  court: {
    none: 'Finality without even a hearing. This is stricter than Hobbes, who let subjects sue the sovereign before judges it appointed (ch. XXI). Later, the citizen found no court to petition.',
    subordinate: 'Close to Hobbes’s own arrangement: subjects may sue the sovereign before judges it appoints (ch. XXI), and no judge sits above it (ch. XXIX).',
    independent: 'You answered Locke’s §13 worry with a second judge, and so invited Hobbes’s question about who judges that judge.',
  },
  oversight: {
    internal: 'The accused investigated itself. Hobbes would value the finality and Locke would recognise the danger.',
    tribunal: 'Judgment entrusted to judges behind closed doors. The citizens’ trust moved one step further away from them rather than disappearing.',
    public: 'Locke’s people as judge, given the evidence. Security paid for it.',
    amnesty: 'Peace without judgment. The question was postponed, not answered.',
  },
  remedy: {
    petition: 'You kept a final judge and a channel for complaint.',
    election: 'Periodic accountability. The people judge, but only by what they can see, and only every seven years.',
    recall: 'Locke’s remedy in immediate form, as strong as the information behind it.',
    review: 'A judge of the judges. The regress was not escaped, only moved.',
  },
}

export function optionLabel(decisionId: string, optionId: string): string {
  if (decisionId === 'winter') {
    const m = optionId.split(',').map((x) => (x === 'share' ? 'shared' : 'kept'))
    return 'Grain ' + m.join(', then ')
  }
  return findOption(decisionId, optionId)?.label ?? optionId
}

export function foundations(s: GameState) {
  return ACTS.flatMap((a) =>
    a.decisions
      .filter((d) => s.choices[d.id])
      .map((d) => {
        const opt = findOption(d.id, s.choices[d.id])
        return {
          act: a.numeral,
          decision: d.id,
          title: d.title,
          choice: optionLabel(d.id, s.choices[d.id]),
          protects: opt?.protects ?? (d.id === 'winter' ? 'Your own district’s grain' : ''),
          risks: opt?.risks ?? (d.id === 'winter' ? 'The common defence' : ''),
          thinker: DECISION_THINKER[d.id],
          reflection: REFLECT[d.id]?.[s.choices[d.id]] ?? (d.id === 'winter' ? 'You lived through the logic of Leviathan ch. XIII before you were asked to answer it.' : ''),
        }
      }),
  )
}

export function achievementsAndVulnerabilities(s: GameState) {
  const a = s.actual
  const c = s.culture
  const ach: string[] = []
  const vul: string[] = []
  if (a.security >= 55) ach.push('A long peace: real protection from raids and disorder.')
  if (a.prosperity >= 55) ach.push('A prosperous harbour.')
  if (a.equity >= 60) ach.push('Resources shared widely among the wards.')
  if (a.records >= 55) ach.push('A city that remembers: a substantial, preserved record.')
  if (c.inquiry >= 60) ach.push('Strong habits of independent inquiry.')
  if (c.cohesion >= 60) ach.push('Deep civic solidarity and a shared identity.')
  if (c.participation >= 60) ach.push('A citizenry practised in taking part.')
  if (a.capacity >= 60) ach.push('A capable state that can act quickly when it must.')
  if (a.corruption < 25) ach.push('Little misuse of entrusted power.')
  if (a.security < 40) vul.push('Exposure to raids and disorder.')
  if (a.equity < 40) vul.push('Wealth concentrated in few hands, and dependence on them.')
  if (a.records < 35) vul.push('A thin record: what happened is easily lost.')
  if (a.concentration >= 65) vul.push('Power gathered in one place, with much depending on its judgment.')
  if (a.corruption >= 40) vul.push('Entrusted power misused, and much of it unseen.')
  if (c.cohesion < 35) vul.push('A fragmented public, slow to act together.')
  if (c.inquiry < 35) vul.push('Few habits of questioning authority.')
  if (a.stability < 35) vul.push('Fragile institutions.')
  if (!ach.length) ach.push('Survival across three generations. That is not nothing.')
  if (!vul.length) vul.push('No single glaring weakness, which can itself breed complacency.')
  return { ach, vul }
}

export function perceptionGap(s: GameState) {
  const rows = [
    { label: 'Security', actual: s.actual.security, perceived: s.perceived.security },
    { label: 'Prosperity', actual: s.actual.prosperity, perceived: s.perceived.prosperity },
    { label: 'Fairness of distribution', actual: s.actual.equity, perceived: s.perceived.fairness },
    { label: 'Misuse of power (actual) vs. awareness of it', actual: s.actual.corruption, perceived: s.perceived.awareness },
  ]
  return rows.map((r) => ({ ...r, gap: Math.round(r.perceived - r.actual) }))
}

export function informationAccess(s: GameState) {
  return ACTIONS.filter((a) => a.id !== 'compare').map((a) => {
    const st = actionStatus(s, a.id)
    return { id: a.id, label: a.label, available: st.available, reason: st.reason }
  })
}

export function judgmentStory(s: GameState) {
  const c = s.citizen!
  const marks = c.judgments
  const first = marks[0]
  const last = marks[marks.length - 1]
  const revised = marks.filter((m) => m.reason === 'revision').length
  const consulted = c.evidence.filter((e) => e.actionId !== 'notice')
  const unavailable = c.attempted
  const available = ACTIONS.filter((a) => actionStatus(s, a.id).available && !c.taken.includes(a.id) && a.id !== 'compare')
  return {
    first: first ? { label: JUDGMENT_LABEL[first.judgment], confidence: first.confidence } : null,
    last: last ? { label: JUDGMENT_LABEL[last.judgment], confidence: last.confidence, id: last.judgment } : null,
    revised,
    marks: marks.map((m) => ({ ...m, label: JUDGMENT_LABEL[m.judgment] })),
    consulted: consulted.map((e) => ({ id: e.id, source: e.source, title: e.title, reliability: e.reliability, rated: c.rated[e.id] ?? null })),
    unavailable: unavailable.map((id) => ({ id, label: ACTIONS.find((a) => a.id === id)!.label, reason: actionStatus(s, id).reason })),
    notTaken: available.map((a) => a.label),
  }
}

export function realityOdds(s: GameState) {
  const w = realityWeights(s)
  const total = Object.values(w).reduce((t, v) => t + v, 0)
  return (Object.entries(w) as [keyof typeof w, number][]).map(([k, v]) => ({ id: k, label: REALITY_LABEL[k], share: v / total }))
}

export interface DiagramNode {
  id: string
  col: 0 | 1 | 2
  label: string
  detail: string
}
export interface DiagramEdge {
  from: string
  to: string
  trace: number
}

const MECH_LABEL: Record<Trace['mechanism'], string> = {
  education: 'Education → frames of judgment',
  information: 'Information → available evidence',
  sovereignty: 'Sovereignty → who decides disputes',
  accountability: 'Accountability → means of challenge',
  economy: 'Economy → who holds the records',
}

/** Founding decisions → mechanisms → what the citizen met, all from traces. */
export function causalDiagram(s: GameState) {
  const ts = traces(s)
  const nodes: DiagramNode[] = []
  const edges: DiagramEdge[] = []
  const seen = new Set<string>()
  const node = (n: DiagramNode) => {
    if (!seen.has(n.id)) {
      seen.add(n.id)
      nodes.push(n)
    }
  }
  ts.forEach((t, idx) => {
    const causeLabel = t.cause === 'alloc' ? 'Treasury: records funding' : (ACTS.flatMap((a) => a.decisions).find((d) => d.id === t.cause)?.title ?? t.cause)
    const choice = t.cause === 'alloc' ? '' : optionLabel(t.cause, s.choices[t.cause] ?? '')
    node({ id: 'd:' + t.cause, col: 0, label: causeLabel, detail: choice })
    node({ id: 'm:' + t.mechanism, col: 1, label: MECH_LABEL[t.mechanism], detail: '' })
    const outId = 'c:' + (t.actionId ?? t.cause + idx)
    const outLabel = t.actionId ? (ACTIONS.find((a) => a.id === t.actionId)?.label ?? t.actionId) : t.cause === 'sovereign' ? 'Who issued the Edict' : t.cause === 'remedy' ? 'Your means of challenge' : 'The Edict’s appeal'
    node({ id: outId, col: 2, label: outLabel, detail: t.encountered ? 'You met this' : 'You did not test this' })
    edges.push({ from: 'd:' + t.cause, to: 'm:' + t.mechanism, trace: idx })
    edges.push({ from: 'm:' + t.mechanism, to: outId, trace: idx })
  })
  return { nodes, edges, traces: ts }
}

export interface HistorySummary {
  id: string
  name: string
  date: string
  seed: number
  choices: Record<string, string>
  reality: string
  realityLabel: string
  finalJudgment: string
  finalAction: string
  support: number
  actual: { security: number; records: number; concentration: number; corruption: number; inquiry: number }
}

export function summarize(s: GameState): HistorySummary {
  const c = s.citizen!
  const last = c.judgments[c.judgments.length - 1]
  return {
    id: `${s.seed}-${s.name}-${c.finalAction}`,
    name: s.name,
    date: new Date().toISOString().slice(0, 10),
    seed: s.seed,
    choices: s.choices,
    reality: c.reality,
    realityLabel: REALITY_LABEL[c.reality],
    finalJudgment: last ? JUDGMENT_LABEL[last.judgment] : '—',
    finalAction: c.finalAction ?? '—',
    support: Math.round(edictSupport(s)),
    actual: {
      security: Math.round(s.actual.security),
      records: Math.round(s.actual.records),
      concentration: Math.round(s.actual.concentration),
      corruption: Math.round(s.actual.corruption),
      inquiry: Math.round(s.culture.inquiry),
    },
  }
}

export { edictSupportByGroup, challengeMechanism }
