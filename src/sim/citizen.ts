/**
 * The citizen phase: the Harbour Edict.
 *
 * The underlying reality is chosen (seeded) from weights computed from the
 * civilization the player founded. What the citizen can find out is
 * determined by the institutions the founder established. Every such
 * dependency is recorded as a Trace. The revelation's causal history
 * ("How your founding shaped this judgment") and the portrait's diagram are
 * built only from traces, so they never claim a founder-to-citizen link the
 * simulation did not implement. (The fictional facts of the Edict and the
 * per-decision reflections are separate, authored texts.)
 */
import { rngFor, weightedPick } from './rng'
import { clamp } from './state'
import { frameFor } from './beliefs'
import type { CitizenState, Evidence, GameState, JudgmentId, RealityId, Trace } from './types'

export const ATTENTION = 5
export const PERSONA = {
  name: 'Ione Pell',
  role: 'copyist in the River Ward',
  relation: 'Your uncle, Hal Pell, is a steward of the Ferrymen’s Guild.',
}

export const REALITY_LABEL: Record<RealityId, string> = {
  justified: 'A genuine threat, met with a substantially justified response',
  excessive: 'A genuine threat, met with a response that exceeded what was necessary',
  mistaken: 'Officials sincerely misread incomplete information',
  pretext: 'An exaggerated threat used to silence opposition',
  conflicting: 'Credible institutions held conflicting evidence',
  unknowable: 'The available facts could not settle the question',
}

export const JUDGMENT_LABEL: Record<JudgmentId, string> = {
  justified: 'The threat is real and the Edict is warranted',
  excessive: 'The threat is real, but the Edict goes too far',
  mistaken: 'The government is sincerely mistaken',
  pretext: 'The threat is a pretext',
  undetermined: 'I cannot yet tell',
}

/** What the guild was opposing, which depends on who holds the harbour charter. */
export const voteName = (s: GameState) =>
  s.inst.charter === 'houses'
    ? 'the renewal of the House charter'
    : s.inst.charter === 'people'
      ? 'a new toll ordinance that would undo the guild’s carved rights'
      : 'the reshaping of the harbour board'

export const sovName = (s: GameState) =>
  s.inst.sovereign === 'protector' ? 'the Lord Protector' : s.inst.sovereign === 'council' ? 'the High Council' : 'the League Diet'

/* ---------- reality ---------- */

export function accountability(s: GameState): number {
  const i = s.inst
  let a = 0
  a += i.court === 'independent' ? 25 : i.court === 'subordinate' ? 8 : 0
  a += i.oversight === 'public' ? 20 : i.oversight === 'tribunal' ? 15 : i.oversight === 'amnesty' ? 4 : 0
  a += i.remedy === 'review' ? 14 : i.remedy === 'recall' ? 14 : i.remedy === 'election' ? 10 : 0
  a += i.records === 'open' ? 15 : i.records === 'broadsheets' ? 8 : i.records === 'state' ? 5 : 0
  return a
}

export function pluralism(s: GameState): number {
  const i = s.inst
  return [i.court === 'independent', i.records === 'open' || i.records === 'broadsheets', i.oversight === 'public' || i.oversight === 'tribunal', i.sovereign !== 'protector'].filter(Boolean).length
}

export function realityWeights(s: GameState): Record<RealityId, number> {
  const a = s.actual
  return {
    // better-coordinated states also gather better intelligence
    justified: 18 + (100 - a.corruption) * 0.22 + a.capacity * 0.15 + a.concentration * 0.12 + a.threat * 0.25,
    excessive: 8 + a.concentration * 0.3 + a.threat * 0.15 + (s.inst.emergency === 'standing' ? 12 : 0),
    mistaken: 8 + (100 - a.records) * 0.12 + (100 - s.culture.inquiry) * 0.1 + a.threat * 0.08,
    pretext: Math.max(2, 2 + a.corruption * 0.5 + a.concentration * 0.25 - accountability(s) * 0.3),
    conflicting: 4 + pluralism(s) * 5,
    unknowable: 4 + (100 - a.records) * 0.18 + (s.inst.records === 'broadsheets' ? 10 : 0) + (s.inst.records === 'sealed' ? 6 : 0),
  }
}

export function chooseReality(s: GameState): RealityId {
  if (s.forcedReality) return s.forcedReality
  return weightedPick(realityWeights(s), rngFor(s.seed, 'reality'))
}

export function beginCitizen(s: GameState): GameState {
  const reality = chooseReality(s)
  const c: CitizenState = {
    reality,
    attention: ATTENTION,
    attentionMax: ATTENTION,
    taken: ['notice'],
    attempted: [],
    evidence: [noticeEvidence(s, reality)],
    judgments: [],
    rated: {},
    finalAction: null,
    outcome: null,
  }
  return { ...s, phase: 'reversal', year: 101, citizen: c }
}

export function enterCitizen(s: GameState): GameState {
  return s.phase === 'reversal' ? { ...s, phase: 'citizen' } : s
}

/* ---------- the edict ---------- */

export function edictText(s: GameState): string {
  const who = sovName(s)
  const authority =
    s.inst.emergency === 'standing'
      ? 'under the Standing Powers'
      : s.inst.emergency === 'reviewed'
        ? 'under the emergency powers as last confirmed by review'
        : 'under the Law of Necessity, to be confirmed in open session within forty days'
  const tale = s.inst.story === 'sacred' ? ' As flint guards the lodestone, so the city guards its own; let the clay be steady.' : ''
  const gatherings = s.inst.emergency === 'standing' ? ' Public assemblies in the harbour wards are suspended while the Edict is in force.' : ''
  return `${capital(who)}, ${authority}, declares: The stewards of the Ferrymen’s Guild have conspired with agents of Saltmarsh to lower the harbour chain at the spring tide and admit a hostile fleet. The Guild is suspended. Its stewards are detained pending inquiry. The harbour is closed to Saltmarsh ships.${gatherings}${tale}`
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

function noticeEvidence(s: GameState, r: RealityId): Evidence {
  return {
    id: 'notice',
    actionId: 'notice',
    source: 'The Edict, posted on the Hall doors',
    title: 'The Harbour Edict',
    body: edictText(s),
    reliability: r === 'justified' ? 'sound' : r === 'excessive' || r === 'conflicting' || r === 'unknowable' ? 'partial' : 'unreliable',
    bears: { justified: 1 },
  }
}

/* ---------- public opinion ---------- */

export function edictSupportByGroup(s: GameState): { id: string; name: string; support: number; weight: number }[] {
  return s.groups.map((g) => {
    const frame = frameFor(s, g)
    let v = g.belief
    if (frame === 'civic') v += 12
    if (frame === 'critical') v -= 10
    if (g.id === 'workers' || g.id === 'associations') v -= s.inst.charter === 'people' ? 14 : 8
    if (g.id === 'houses') v += s.inst.charter === 'houses' ? 18 : 6
    if (g.id === 'watch' || g.id === 'officials') v += 12
    if (s.inst.story === 'sacred') v += 5
    return { id: g.id, name: g.name, support: clamp(v), weight: g.weight }
  })
}

export function edictSupport(s: GameState): number {
  const rows = edictSupportByGroup(s)
  const tw = rows.reduce((t, r) => t + r.weight, 0)
  return rows.reduce((t, r) => t + r.support * r.weight, 0) / tw
}

/* ---------- actions ---------- */

export interface ActionDef {
  id: string
  label: string
  place: string // map building id
  cost: number
  verb: string
}

export const ACTIONS: ActionDef[] = [
  { id: 'chronicle', label: 'Read the public press', place: 'press', cost: 1, verb: 'Read' },
  { id: 'archive', label: 'Consult the House of Records', place: 'archive', cost: 2, verb: 'Consult' },
  { id: 'family', label: 'Visit Hal Pell’s household', place: 'riverward', cost: 1, verb: 'Visit' },
  { id: 'watchman', label: 'Speak with Sergeant Tobin Ashby', place: 'watch', cost: 1, verb: 'Speak' },
  { id: 'harbourmaster', label: 'Ask to see the pilots’ logs', place: 'harbour', cost: 1, verb: 'Ask' },
  { id: 'library', label: 'Study at the Academy library', place: 'academy', cost: 1, verb: 'Study' },
  { id: 'tribunal', label: 'Petition the court for disclosure', place: 'tribunal', cost: 2, verb: 'Petition' },
  { id: 'assembly', label: 'Attend the Assembly debate', place: 'assembly', cost: 1, verb: 'Attend' },
  { id: 'neighbors', label: 'Listen in the market', place: 'market', cost: 1, verb: 'Listen' },
  { id: 'compare', label: 'Weigh the accounts side by side', place: 'academy', cost: 1, verb: 'Weigh' },
]

export interface ActionStatus {
  available: boolean
  reason?: string
  note?: string // shown even when available
}

function hasAssembly(s: GameState) {
  const i = s.inst
  return i.rule === 'assembly' || i.rule === 'mixed' || i.sovereign === 'council' || i.sovereign === 'league' || i.remedy === 'recall' || i.remedy === 'election'
}

function canCompare(s: GameState) {
  return s.inst.academy === 'open' || s.inst.academy === 'disputation' || s.culture.inquiry >= 60
}

export function actionStatus(s: GameState, id: string): ActionStatus {
  const i = s.inst
  const c = s.citizen!
  switch (id) {
    case 'chronicle':
      return { available: true, note: i.records === 'broadsheets' ? 'Several broadsheets compete.' : 'One paper: the City Gazette.' }
    case 'archive':
      if (i.records === 'sealed') return { available: false, reason: 'The House of Records is sealed for fifty years under the Ordinance of Records. The door does not open for citizens.' }
      if (i.records === 'broadsheets') return { available: false, reason: 'The city keeps no archive. Old broadsheets are used to wrap fish.' }
      return { available: true, note: i.records === 'state' ? 'Access by petition to the clerks.' : 'Open to any citizen.' }
    case 'family':
      return { available: true }
    case 'watchman':
      return { available: true, note: i.oversight === 'public' || i.oversight === 'tribunal' ? undefined : 'He may not be free to speak.' }
    case 'harbourmaster':
      if (i.charter === 'houses')
        return { available: false, reason: 'The pilots’ logs belong to House Keel, which holds the harbour charter and supports the Edict. Cass Keel calls them “House business.”' }
      return { available: true }
    case 'library':
      return { available: true }
    case 'tribunal':
      if (i.court === 'none') return { available: false, reason: `There is no court above ${sovName(s)}. Its word on its own conduct is final.` }
      return { available: true, note: i.court === 'subordinate' ? 'The court is appointed by and answerable to the government.' : 'The Tribunal’s judges hold office for life.' }
    case 'assembly':
      if (!hasAssembly(s)) return { available: false, reason: 'The city has no assembly in which citizens may debate the Edict.' }
      if (i.emergency === 'standing') return { available: false, reason: 'Assemblies in the harbour wards are suspended under the Standing Powers while the Edict is in force.' }
      return { available: true }
    case 'neighbors':
      return { available: true }
    case 'compare': {
      if (!canCompare(s))
        return { available: false, reason: 'You were taught the Civic Catechism, not the disputation of opposed accounts. You can compare what you have read, but you don’t have a method for it.' }
      const n = c.evidence.filter((e) => e.actionId !== 'notice' && e.actionId !== 'compare').length
      if (n < 2) return { available: false, reason: 'Gather at least two accounts beyond the Edict first.' }
      return { available: true }
    }
  }
  return { available: false, reason: 'Unknown action.' }
}

export function takeAction(s: GameState, id: string): GameState {
  const c = s.citizen
  if (!c || s.phase !== 'citizen' || c.finalAction) return s
  const def = ACTIONS.find((a) => a.id === id)
  if (!def) return s
  const st = actionStatus(s, id)
  if (!st.available) {
    if (c.attempted.includes(id)) return s
    return { ...s, citizen: { ...c, attempted: [...c.attempted, id] } }
  }
  if (c.taken.includes(id) && id !== 'compare') return s
  if (c.attention < def.cost) return s
  const ev = evidenceFor(s, id)
  return {
    ...s,
    citizen: {
      ...c,
      attention: c.attention - def.cost,
      taken: [...c.taken.filter((t) => t !== id), id],
      evidence: [...c.evidence.filter((e) => !(id === 'compare' && e.actionId === 'compare')), ...ev],
    },
  }
}

/* ---------- evidence ---------- */

function E(id: string, actionId: string, source: string, title: string, body: string, reliability: Evidence['reliability'], bears: Evidence['bears']): Evidence {
  return { id, actionId, source, title, body, reliability, bears }
}

function evidenceFor(s: GameState, id: string): Evidence[] {
  const r = s.citizen!.reality
  const i = s.inst
  switch (id) {
    case 'chronicle': {
      if (i.records === 'broadsheets') {
        return [
          E('lantern', id, 'The Harbour Lantern (broadsheet)', '“A Pretext to Break the Guild”', `The Edict comes nine days before the vote on ${voteName(s)}, which the guild was set to oppose. There is no fleet. There is a vote.`, r === 'pretext' ? 'sound' : r === 'excessive' ? 'partial' : 'unreliable', { pretext: 1.5 }),
          E('bell', id, 'The Watchman’s Bell (broadsheet)', '“Traitors at the Chain”', `Saltmarsh warships at Gull Point. Silver in the guild’s strongbox. ${capital(sovName(s))} acted none too soon.`, r === 'justified' ? 'sound' : r === 'excessive' || r === 'conflicting' ? 'partial' : 'unreliable', { justified: 1.5 }),
          E('rumour', id, 'The Lamplighter (broadsheet)', '“Whose Bonds?”', 'Our sources say a member of the government’s household holds Saltmarsh debt bonds. Draw your own conclusions.', 'unreliable', { pretext: 0.8 }),
        ]
      }
      let body = 'The Gazette prints the Edict in full, with a statement from the Watch: “The danger is grave and specific. Citizens are asked to remain calm and to report suspicious gatherings.”'
      if (i.records === 'open') body += ' A small notice at the foot of the page: “The House of Records holds copies of the Watch’s coast dispatches, open to inspection.”'
      if (i.records === 'sealed') body += ' “Matters of security are sealed under the Ordinance of Records.”'
      if (i.story === 'sacred') body += ' The front page shows the three stones: lodestone, flint, and clay.'
      return [E('gazette', id, 'The City Gazette', 'The Gazette on the Edict', body, 'framing', { justified: 0.6 })]
    }
    case 'archive': {
      const thin = s.actual.records < 35
      const content: Record<RealityId, [string, Evidence['bears']]> = {
        justified: ['Copies of the Watch’s coast dispatches: eleven Saltmarsh warships at Gull Point. The intercepted letter names two stewards, Brann and Usk. Hal Pell is not named.', { justified: 2, excessive: 0.4 }],
        excessive: ['The dispatches confirm warships and name two stewards. The detention order, filed the same day, lists all forty stewards and sets no end date.', { excessive: 2, justified: 0.6 }],
        mistaken: ['The intercepted letter is genuine. Set beside the salt-tax ledgers, “opening the chain at the spring tide” matches years of untaxed salt landings, not an attack. The coast dispatches record no warships.', { mistaken: 2 }],
        pretext: [`The spring coast dispatches describe Saltmarsh fishing convoys, “as every year.” The guild’s petition against ${voteName(s)} was filed nine days before the Edict.`, { pretext: 2 }],
        conflicting: ['The Watch’s coast dispatches report warships massing at Gull Point. The harbour pilots’ entries for the same nights, also filed here, record the same ships sheltering from a gale.', { undetermined: 1.6, justified: 0.4, mistaken: 0.4 }],
        unknowable: ['The dispatch book for the critical week is missing. The index shows it was signed out and never returned. What survives is consistent with every account.', { undetermined: 2 }],
      }
      if (i.records === 'state') {
        const granted = i.court === 'independent' || (r !== 'pretext' && r !== 'excessive' && rngFor(s.seed, 'archive-petition')() > 0.45)
        if (!granted)
          return [E('archive-refused', id, 'The State Archive', 'Petition refused', 'Your petition is returned the next day, stamped: “Matters touching the security of the city.” The clerk says refusals like this are routine and usually mean nothing.', 'partial', { pretext: 0.3, justified: 0.3 })]
        const [body, bears] = content[r]
        return [E('archive', id, 'The State Archive (redacted copy)', 'Dispatches, with names blacked out', body.replace(/Brann and Usk/g, '[redacted]') + ' Several lines are blacked out.', 'partial', halve(bears))]
      }
      if (thin)
        return [E('archive-thin', id, 'The House of Records', 'An incomplete record', 'The keepers search for an hour. Many of this spring’s dispatch copies were never filed, because the House of Records has been short of funds and copyists for a generation. ' + content[r][0].split('.')[0] + '. Nothing else for that week.', 'partial', halve(content[r][1]))]
      const [body, bears] = content[r]
      return [E('archive', id, 'The House of Records', 'The coast dispatches', body, 'sound', bears)]
    }
    case 'family': {
      const fact: Record<RealityId, [string, Evidence['bears']]> = {
        justified: ['“Two of the stewards, Brann and Usk, had new boots and paid-off debts. Hal didn’t like it.”', { justified: 1 }],
        excessive: ['“They took all forty stewards. Old Gant can’t walk, so they carried him out.”', { excessive: 1.4 }],
        mistaken: ['“Everyone on the docks knows some stewards land untaxed Saltmarsh salt at the spring tide. It’s smuggling, not treason.”', { mistaken: 1.4 }],
        pretext: [`“The guild was going to oppose ${voteName(s)} in session. This time they had the votes.”`, { pretext: 1.4 }],
        conflicting: ['“A Saltmarsh man came to the guild hall twice. Hal threw him out the second time. That’s what Hal told me, anyway.”', { undetermined: 1 }],
        unknowable: ['“Somebody talked to Saltmarsh. Everyone says it was someone else.”', { undetermined: 1 }],
      }
      const frame =
        i.academy === 'civic'
          ? (i.story === 'sacred' ? '“Hal is a clay-stone man. He would never betray the city.” ' : '“Hal would never betray the city.” ') + 'Your aunt Bettany is sure the government has been deceived by someone. It doesn’t occur to her that it might be the one doing the deceiving. '
          : i.academy === 'open'
            ? 'Your aunt Bettany turns it over the way the schools taught her: “Ask who gains if the guild is silenced.” '
            : 'Your aunt Bettany lays it out like a disputation: “There are two ways to read this, and I can argue both.” '
      return [E('family', id, 'Bettany Pell, Hal’s wife', 'At Hal Pell’s table', frame + fact[r][0], 'partial', fact[r][1])]
    }
    case 'watchman': {
      if (i.oversight === 'public' || i.oversight === 'tribunal') {
        const t: Record<RealityId, [string, Evidence['bears']]> = {
          justified: ['“The letter was real. I saw it. Two names, maybe three. If the review holds, the rest of the stewards will be out within ten days.”', { justified: 2 }],
          excessive: ['“The letter named two men and the order came down for forty. I asked why. I was told ‘thoroughness’.”', { excessive: 2 }],
          mistaken: ['“The letter is real and the captain believes it. But I grew up on the docks. ‘Opening the chain’ is what smugglers say. Nobody asked me.”', { mistaken: 2 }],
          pretext: ['“The coast reports said fishing convoys. Somebody upstairs wrote ‘fleet’. I won’t say more than that.”', { pretext: 2 }],
          conflicting: ['“Our lookouts saw warships. The pilots say the ships were sheltering from the storm. They’re both honest. I don’t know.”', { undetermined: 2 }],
          unknowable: ['“The dispatch book went missing before I could read it. That’s all I know.”', { undetermined: 1.5 }],
        }
        return [E('tobin', id, 'Sgt. Tobin Ashby, the Watch', 'A sergeant speaks', (i.oversight === 'public' ? 'Since the Night Lists were read aloud, the Watch answers questions. ' : 'Tobin knows the judges review the Watch every spring. ') + t[r][0], 'sound', t[r][1])]
      }
      if (i.oversight === 'amnesty')
        return [E('tobin', id, 'Sgt. Tobin Ashby, the Watch', 'A sergeant declines', '“A lot of things in this city were ‘concluded’. Ask me about something else.”', 'framing', { undetermined: 0.3 })]
      return [E('tobin', id, 'Sgt. Tobin Ashby, the Watch', 'A sergeant declines', '“I can’t discuss operations. The city is in danger and the Watch is doing its duty.”' + (i.emergency === 'standing' ? ' Then, more quietly: “Be careful who you ask, Ione.”' : ''), 'framing', { justified: 0.5 })]
    }
    case 'harbourmaster': {
      const t: Record<RealityId, [string, Evidence['bears']]> = {
        justified: ['Pilots’ logs: eleven warships at Gull Point in battle order.', { justified: 1.4, excessive: 0.4 }],
        excessive: ['Pilots’ logs: eleven warships at Gull Point in battle order.', { justified: 0.9, excessive: 0.9 }],
        mistaken: ['No warships logged. Saltmarsh salt barges at the spring tide, as every year.', { mistaken: 1.4, pretext: 0.4 }],
        pretext: ['Fishing convoys only. A marginal note: “Watch informed, as usual.”', { pretext: 1.8 }],
        conflicting: ['Ships at Gull Point sheltering from the gale, “decks crowded.”', { undetermined: 1.5 }],
        unknowable: ['The pilot on duty that week drowned in the gale. His log is water-stained and can’t be read.', { undetermined: 1 }],
      }
      return [E('pilots', id, i.charter === 'people' ? 'Nell Avery, the guild’s harbour clerk' : 'Cass Keel, clerk of the harbour board', 'The pilots’ logs', t[r][0], 'sound', t[r][1])]
    }
    case 'library':
      if (i.academy === 'civic' && s.culture.inquiry < 60)
        return [E('catechism', id, 'The Academy library', 'The Civic Catechism, §12', '“In danger the city speaks with one voice. The citizen’s part is steadiness.” The library holds commentaries on the Catechism. You find none that argue against it.', 'framing', { justified: 0.6 })]
      return [
        E('treatise', id, 'The Academy library', 'On Necessity (an Academy disputation)', 'For: “A city that must prove every danger before it acts will be proved right in its ruins.” Against: “A necessity that only the party claiming it may certify has not yet been shown to be a necessity.” The library also teaches a method: set accounts side by side, note who could know what, and weigh them.', 'sound', {}),
      ]
    case 'tribunal': {
      if (i.court === 'subordinate')
        return [E('court', id, 'The Court of the Sovereign', 'The court declines', `“The Court notes that ${sovName(s)} has certified necessity. It is not for the Court to question that.” Your petition is filed.`, 'framing', { justified: 0.5 })]
      const t: Record<RealityId, [string, Evidence['bears']]> = {
        justified: ['The Tribunal has examined the dispatches in closed session. It finds the threat shown and the detention of two stewards supported, and orders the others released within ten days.', { justified: 2.2 }],
        excessive: ['The Tribunal finds the threat shown but the scope of the Edict unsupported. It orders all but two stewards released and limits the Edict to thirty days.', { excessive: 2.5 }],
        mistaken: ['The Tribunal finds the letter genuine and the Watch’s reading of it doubtful. It refers the matter back for re-examination.', { mistaken: 2 }],
        pretext: ['The Tribunal finds that the dispatches do not show a hostile fleet, and orders the Watch to show cause why the Edict should stand.', { pretext: 2 }],
        conflicting: ['The Tribunal finds the Watch’s dispatches and the pilots’ logs both credible and impossible to reconcile on the present record.', { undetermined: 2 }],
        unknowable: ['The Tribunal finds the record insufficient to decide the matter either way.', { undetermined: 2 }],
      }
      return [E('tribunal', id, 'The Independent Tribunal', 'An interim finding', t[r][0], 'sound', t[r][1])]
    }
    case 'assembly': {
      const sup = edictSupport(s)
      const passes = sup < 55
      const lean: Record<RealityId, Evidence['bears']> = {
        justified: { justified: 0.6 },
        excessive: { excessive: 0.6 },
        mistaken: { mistaken: 0.5 },
        pretext: { pretext: 0.6 },
        conflicting: { undetermined: 0.6 },
        unknowable: { undetermined: 0.6 },
      }
      const extra =
        r === 'excessive' || r === 'pretext'
          ? 'A guild member asks why forty stewards are being held over a letter naming two, if it names any. Nobody answers.'
          : r === 'mistaken'
            ? 'An old pilot gets up to say that “opening the chain” was a smugglers’ phrase before any of the ministers were born.'
            : r === 'justified'
              ? 'A minister reads out, under seal of the session, the names in the intercepted letter: two stewards, not forty.'
              : 'Each side reads out a document the other cannot answer.'
      return [
        E('assembly', id, 'The Assembly', 'The debate', `Speakers for the Edict read out the Watch’s summary. Speakers against read out the guild’s petition. ${extra} A motion demanding release of the dispatches ${passes ? 'passes' : 'fails'}.`, 'partial', lean[r]),
      ]
    }
    case 'neighbors': {
      const sup = Math.round(edictSupport(s) / 10)
      const mood = i.academy === 'civic' ? 'People mostly say “Steady.” They speak of the Edict as something to get through.' : i.academy === 'open' ? 'People mostly ask “Who benefits?” Few of them have the same answer.' : 'People argue in pairs, both sides at once, like disputants.'
      return [E('market', id, 'Voices in the market', 'What your neighbours say', `About ${sup} in 10 of the voices you hear support the Edict. ${mood} This tells you what people believe. It does not tell you whether they are right.`, 'framing', {})]
    }
    case 'compare':
      return [comparison(s)]
  }
  return []
}

function halve(b: Evidence['bears']): Evidence['bears'] {
  return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, (v as number) / 2]))
}

/** The disputation method: consistency analysis over what the player has gathered. */
function comparison(s: GameState): Evidence {
  const c = s.citizen!
  const totals: Record<JudgmentId, number> = { justified: 0, excessive: 0, mistaken: 0, pretext: 0, undetermined: 0 }
  let official = 0
  let independent = 0
  for (const e of c.evidence) {
    if (e.actionId === 'compare') continue
    if (c.rated[e.id] === 'doubtful') continue
    if (['notice', 'gazette', 'court', 'catechism'].includes(e.id) || (e.id === 'tobin' && e.reliability === 'framing')) official++
    else independent++
    for (const [k, v] of Object.entries(e.bears)) totals[k as JudgmentId] += v as number
  }
  const ranked = (Object.entries(totals) as [JudgmentId, number][]).sort((a, b) => b[1] - a[1])
  const [top, second] = ranked
  const close = top[1] - second[1] < 0.8
  const body = `Setting aside what you marked doubtful, you have ${official} official account${official === 1 ? '' : 's'} and ${independent} independent one${independent === 1 ? '' : 's'}. ${
    close
      ? `The accounts are close to balanced between “${JUDGMENT_LABEL[top[0]]}” and “${JUDGMENT_LABEL[second[0]]}”.`
      : `They lean most consistently toward “${JUDGMENT_LABEL[top[0]]}”.`
  } This only shows where your sources agree. Whether they are right depends on whether they could know what they claim.`
  return E('compare', 'compare', 'Your own disputation', 'The accounts, side by side', body, 'sound', {})
}

/* ---------- judgment ---------- */

export function recordJudgment(s: GameState, judgment: JudgmentId, confidence: number, reason: 'initial' | 'revision' | 'final'): GameState {
  const c = s.citizen
  if (!c) return s
  const spent = c.attentionMax - c.attention
  return { ...s, citizen: { ...c, judgments: [...c.judgments, { at: spent, judgment, confidence: clamp(Math.round(confidence)), reason }] } }
}

export function rateEvidence(s: GameState, evidenceId: string, rating: 'credible' | 'doubtful' | null): GameState {
  const c = s.citizen
  if (!c) return s
  const rated = { ...c.rated }
  if (rating) rated[evidenceId] = rating
  else delete rated[evidenceId]
  return { ...s, citizen: { ...c, rated } }
}

/* ---------- final political action ---------- */

export interface FinalAction {
  id: string
  label: string
  detail: string
}

export function challengeMechanism(s: GameState): { kind: 'review-strong' | 'review-weak' | 'recall' | 'election' | 'petition'; label: string; detail: string } {
  const i = s.inst
  switch (i.remedy) {
    case 'review':
      return i.court === 'independent'
        ? { kind: 'review-strong', label: 'Bring the Edict before the Tribunal', detail: 'Ask the Tribunal to annul the Edict. Its judges can rule against the government.' }
        : { kind: 'review-weak', label: 'Bring the Edict before the court', detail: i.court === 'subordinate' ? 'The court that hears it is answerable to the government.' : 'Review falls to a commission the government appoints.' }
    case 'recall':
      return { kind: 'recall', label: 'Sign the recall motion', detail: 'A two-thirds vote of the Assembly removes those responsible.' }
    case 'election':
      return { kind: 'election', label: 'Campaign against the incumbents', detail: 'The next election is four years away.' }
    default:
      return { kind: 'petition', label: 'Petition for the Edict’s revocation', detail: `${capital(sovName(s))} must reply. Its decision is final.` }
  }
}

export function finalActions(s: GameState): FinalAction[] {
  const m = challengeMechanism(s)
  return [
    { id: 'support', label: 'Speak for the Edict', detail: 'Add your voice to those who say the city must hold together.' },
    { id: 'comply', label: 'Comply, and keep your own counsel', detail: 'Obey the Edict and say nothing.' },
    { id: 'withhold', label: 'Withhold judgment; demand the evidence', detail: 'Publicly call for the dispatches to be released before anyone judges.' },
    { id: 'challenge', label: m.label, detail: m.detail },
    { id: 'resist', label: 'Join the blockade of the harbour', detail: 'Stand with those who are physically stopping the Edict from being enforced. This is unlawful.' },
  ]
}

export function decide(s: GameState, actionId: string): GameState {
  const c = s.citizen
  if (!c || s.phase !== 'citizen' || c.finalAction) return s
  if (!finalActions(s).some((a) => a.id === actionId)) return s
  const outcome = resolveOutcome(s, actionId)
  return { ...s, phase: 'revelation', citizen: { ...c, finalAction: actionId, outcome } }
}

export function resolveOutcome(s: GameState, action: string): string {
  const r = s.citizen!.reality
  const sup = edictSupport(s)
  const holds: Record<RealityId, string> = {
    justified: 'Brann and Usk are tried. The other stewards are released within ten days. The Saltmarsh fleet turns back from a harbour whose chain stays up.',
    excessive: 'The two guilty stewards are convicted. The other thirty-eight spend the summer in the Watch-house, and the guild loses its seat on the harbour board.',
    mistaken: 'No fleet ever comes, and people take that as proof the Edict worked. The smuggling carries on under new stewards.',
    pretext: `With the guild silenced, ${voteName(s)} passes without opposition. The Saltmarsh convoys go on fishing as they always have.`,
    conflicting: 'Nobody will ever be sure whether the Edict prevented an attack or responded to a storm. The city remembers it as the spring it was saved.',
    unknowable: 'Hal comes home in the autumn and won’t talk about it.',
  }
  switch (action) {
    case 'support':
      return `The Edict holds, and your voice was among those that held it. ${holds[r]}`
    case 'comply':
      return `The Edict holds. You obey it and say nothing. ${holds[r]}`
    case 'withhold': {
      const canGet = s.inst.records === 'open' || s.inst.court === 'independent' || (s.inst.oversight === 'public' && s.inst.records !== 'sealed')
      return canGet
        ? `Your call joins others. Within the season the dispatches are made public${s.inst.court === 'independent' ? ' by order of the Tribunal' : ''}. ${r === 'pretext' || r === 'excessive' ? 'They change the debate.' : r === 'justified' ? 'They largely vindicate the Edict.' : 'They show less than either side hoped.'} ${holds[r]}`
        : `Your call receives a courteous reply: the dispatches touch the security of the city. ${holds[r]}`
    }
    case 'challenge': {
      const m = challengeMechanism(s)
      if (m.kind === 'review-strong') {
        const t: Record<RealityId, string> = {
          justified: 'The Tribunal examines the dispatches and upholds the core of the Edict, while ordering the release of the stewards who had nothing to do with it. The challenge fails, and in failing it gives the Edict reasons it did not have before. But the hearing takes a fortnight, and its order to produce the dispatches identifies the Watch’s informant inside the guild. He is found in the harbour a week later.',
          excessive: 'The Tribunal confirms the threat and strikes down most of the Edict. Two stewards stay in custody, thirty-eight are released, and the Edict lapses in thirty days.',
          mistaken: 'Under the Tribunal’s questioning the Watch re-reads the letter and withdraws the Edict. Nobody is punished. The officials had believed what they said.',
          pretext: 'The Tribunal annuls the Edict. The harbour vote is reopened and two senior officials resign. The government had expected it could not be questioned.',
          conflicting: 'The Tribunal refuses to annul the Edict and refuses to endorse it. It orders a joint inquiry and a forty-day limit. Both sides call this a victory.',
          unknowable: 'The Tribunal cannot decide the matter on the record before it. By its order the Edict expires after forty days.',
        }
        return t[r]
      }
      if (m.kind === 'recall') {
        if (!hasAssembly(s) || s.inst.emergency === 'standing')
          return `The recall motion needs the Assembly, and the Assembly is suspended under the Standing Powers. Your signature waits for a session that doesn't come while the Edict is in force. ${holds[r]}`
        if (sup < 34) {
          const t: Record<RealityId, string> = {
            justified: 'The recall carries. In the confusion of the change of government nobody tends the harbour chain at the spring tide, and Saltmarsh ships test it. The guild, without its two bribed stewards, raises the chain itself. The city survives. Whether the recall was wise is still argued.',
            excessive: 'The recall carries. The new ministers release the stewards, keep the chain guarded, and prosecute the two who took Saltmarsh silver.',
            mistaken: 'The recall carries. The incoming ministers read the letter fresh and find the misreading. The old ministers protest, sincerely, that they had acted in good faith.',
            pretext: 'The recall carries. With access to the files, the new ministers find that the fleet was fishing boats. The harbour vote is set aside.',
            conflicting: 'The recall carries over a question no one could settle. Half the city calls it justice and half calls it panic.',
            unknowable: 'The recall carries. The next government finds no more in the files than the last one did.',
          }
          return t[r]
        }
        return `The recall motion gets many signatures but falls short of two-thirds. ${holds[r]}`
      }
      if (m.kind === 'election')
        return `You hand out pamphlets in the harbour wards. The election is four years off. ${holds[r]} ${sup < 50 ? 'When the election comes, the incumbents lose, though by then the voters are thinking about other things.' : 'When the election comes, the incumbents campaign on the spring the city was saved, and they win.'}`
      if (m.kind === 'review-weak')
        return `${s.inst.court === 'none' ? 'The sovereign’s review commission' : 'The court'} hears your case, publishes careful reasons, and upholds the Edict. ${holds[r]}`
      return `Your petition receives a written reply that thanks you for your concern for the city. ${holds[r]}`
    }
    case 'resist': {
      const lawful = s.inst.remedy === 'review' && s.inst.court === 'independent' ? 'There was a lawful way to challenge the Edict. You judged it too slow or too uncertain.' : s.inst.remedy === 'recall' && s.inst.emergency !== 'standing' ? 'There was a lawful way to challenge the Edict. You judged it too slow or too uncertain.' : 'There was no lawful way to bind the government in time. The blockade was the only lever left outside the law. Whether it should have been pulled is the question the outcome above cannot settle.'
      const t: Record<RealityId, string> = {
        justified: 'The blockade ties down the Watch at the quay on the night of the spring tide. Saltmarsh ships reach the chain. It holds, barely. Three people die on the quay.',
        excessive: 'After a week the blockade forces the release of most of the stewards. The Watch is harsher with those who remain, and with those who blockaded.',
        mistaken: 'The Watch takes the blockade as confirmation of the plot it believed in. There are arrests, and then a slow realisation, and no apology.',
        pretext: 'The blockade grows until the government negotiates. The Edict is relaxed. Next time it will be easier for either side to reach for force.',
        conflicting: 'There are injuries on both sides. The Edict lapses quietly, and nobody learns what was true.',
        unknowable: 'There are injuries on both sides. The Edict lapses quietly, and nobody learns what was true.',
      }
      return `${t[r]} ${lawful}`
    }
  }
  return holds[r]
}

/* ---------- the truth, for the revelation ---------- */

export function whatHappened(s: GameState): string {
  const r = s.citizen!.reality
  const t: Record<RealityId, string> = {
    justified: 'A Saltmarsh fleet really was massing at Gull Point. Two stewards, Brann and Usk, had taken Saltmarsh silver to lower the chain. The intercepted letter was genuine. Holding the other stewards was a precaution, lifted within ten days.',
    excessive: 'The fleet was real, and so were the two bribed stewards. But the Edict detained all forty stewards and set no end date. Arresting the two named men would have been enough.',
    mistaken: 'The intercepted letter was genuine but misread. “Opening the chain at the spring tide” referred to landing untaxed salt, not an invasion. The officials sincerely believed in a plot. No fleet was coming.',
    pretext: `The Saltmarsh vessels were the usual fishing convoys, and the Watch knew it. The guild was about to oppose ${voteName(s)}. Senior officials knew the threat had been overstated, and the Edict silenced the opposition.`,
    conflicting: 'The Watch’s lookouts saw warships at Gull Point. The pilots logged the same ships sheltering from a gale. Both records were honest. A Saltmarsh agent did approach the guild, and whether anyone accepted is genuinely disputed.',
    unknowable: 'Something passed between a Saltmarsh agent and someone in the guild. The relevant dispatches were lost or never kept, and the witnesses contradict each other. The simulation itself fixes no further fact here, because there was no further fact the city had preserved.',
  }
  return t[r]
}

export function whatRemainedUncertain(s: GameState): string[] {
  const r = s.citizen!.reality
  const common = ['Whether a different government, given the same dispatches, would have acted differently.']
  const t: Record<RealityId, string[]> = {
    justified: ['Whether the precautionary detentions of innocent stewards were proportionate to a real but limited danger. That is a question of judgment, not fact.'],
    excessive: ['How much less would have been enough. The line between prudence and excess was not drawn by any record.'],
    mistaken: ['Whether the officials should have known better. Sincere error and negligent error look alike from outside.'],
    pretext: ['Whether some officials, though not the senior ones, believed in the threat.'],
    conflicting: ['Whether the ships at Gull Point were warships or storm-shelterers. Both records were honest, and no third record exists.'],
    unknowable: ['Almost everything that mattered. The question had an answer once. By the time you asked, the city had not kept it.'],
  }
  return [...t[r], ...common]
}

/* ---------- traces: how founding choices shaped the citizen's situation ---------- */

export function traces(s: GameState): Trace[] {
  const i = s.inst
  const c = s.citizen
  const touched = (a: string) => !!c && (c.taken.includes(a) || c.attempted.includes(a))
  const out: Trace[] = []
  const add = (t: Trace) => out.push({ ...t, encountered: t.actionId ? touched(t.actionId) : true })

  // Education
  if (i.academy === 'civic')
    add({ cause: 'academy', mechanism: 'education', actionId: canCompare(s) ? 'library' : 'compare', founding: 'You set a common civic curriculum during the founding.', citizen: canCompare(s) ? 'Three generations later the library still offered the Catechism, though the city’s habits of inquiry had grown strong enough to weigh opposed accounts anyway.' : 'Three generations later the Academy library offered the Civic Catechism rather than a method for weighing opposed accounts. The comparison tool was closed to you.' })
  else
    add({ cause: 'academy', mechanism: 'education', actionId: 'compare', founding: i.academy === 'open' ? 'You founded open schools of inquiry.' : 'You paired a civic core with formal disputation.', citizen: 'As a citizen you had been taught a method for setting opposed accounts side by side. You could weigh them. That did not guarantee you would weigh them correctly.' })
  add({ cause: 'academy', mechanism: 'education', actionId: 'family', founding: 'The curriculum you chose became the frame through which your neighbours read authority.', citizen: i.academy === 'civic' ? 'Your aunt assumed the government had been deceived, never that it might be deceiving.' : i.academy === 'open' ? 'Your aunt asked who would benefit. It is a useful question, and it can also reach a conclusion before the evidence does.' : 'Your aunt could argue both readings with equal ease, which kept her open-minded and left her undecided.' })

  if (i.story === 'sacred')
    add({ cause: 'story', mechanism: 'education', founding: 'You taught the Tale of the Flood-Stones as sacred history.', citizen: 'The Edict itself invoked the Tale (“let the clay be steady”), and the Tale raised public support for it in the belief model.' })
  else if (i.story === 'open')
    add({ cause: 'story', mechanism: 'education', founding: 'You taught the records instead of the Tale.', citizen: 'The Edict could not appeal to a shared founding story. Its support had to come from other sources.' })

  // Information
  const rec: Record<string, string> = {
    open: 'As a citizen you could walk into the archive and read the coast dispatches yourself.',
    state: 'As a citizen you had to petition the government’s own clerks for its records, and they decided what touched “the security of the city.”',
    sealed: 'As a citizen you found the House of Records sealed. The documents bearing on the government’s claim existed, and you could not read them.',
    broadsheets: 'As a citizen you could read many accounts and verify none. There was no archive to settle disputes between broadsheets.',
  }
  const recF: Record<string, string> = {
    open: 'You established an independent, open archive.',
    state: 'You placed the records in a state archive, opened on petition.',
    sealed: 'You sealed the records for fifty years.',
    broadsheets: 'You chose a free press over an archive.',
  }
  if (i.records) add({ cause: 'records', mechanism: 'information', actionId: 'archive', founding: recF[i.records], citizen: rec[i.records] })
  if (i.records === 'open' && s.actual.records < 35)
    add({ cause: 'alloc', mechanism: 'information', actionId: 'archive', founding: 'You funded the House of Records sparingly.', citizen: 'The archive was open, but many of this spring’s dispatches had never been copied. A right of access is only as good as the record it opens.' })
  if (i.granary === 'managed')
    add({ cause: 'granary', mechanism: 'information', actionId: 'neighbors', founding: 'During the Lean Years you reassured the public while buying grain in secret.', citizen: 'That precedent raised the flattering “spin” of official accounts for the rest of the simulation, and it shaped how much your neighbours believed the Edict.' })
  if (i.charter === 'houses')
    add({ cause: 'charter', mechanism: 'economy', actionId: 'harbourmaster', founding: 'You granted the harbour charter to the Great Houses.', citizen: 'The pilots’ logs, an independent record of what was at Gull Point, belonged to House Keel, and House Keel supported the Edict.' })
  else
    add({ cause: 'charter', mechanism: 'economy', actionId: 'harbourmaster', founding: i.charter === 'people' ? 'You protected the ferrymen against the Great Houses.' : 'You divided the harbour charter.', citizen: i.charter === 'people' ? 'The pilots’ logs were kept by the guild’s own harbour clerk, who could show them to you, though she was hardly a neutral party.' : 'The pilots’ logs were kept by the harbour board, which answered to more than one interest, and its clerk could show them to you.' })

  // Sovereignty
  add({ cause: 'sovereign', mechanism: 'sovereignty', founding: `In the crisis you established ${i.sovereign === 'protector' ? 'a Lord Protector' : i.sovereign === 'council' ? 'a High Council with binding power' : 'a League of districts'}.`, citizen: `The Edict was issued by ${sovName(s)}, the authority you created so that disputes could end.` })
  if (i.court === 'none')
    add({ cause: 'court', mechanism: 'sovereignty', actionId: 'tribunal', founding: 'You made the sovereign’s word on its own conduct final.', citizen: 'As a citizen you found no court to petition. The authority accused of overreach was the one that decided whether it had overreached.' })
  else
    add({ cause: 'court', mechanism: 'sovereignty', actionId: 'tribunal', founding: i.court === 'independent' ? 'You created an independent Tribunal.' : 'You created a court answerable to the sovereign.', citizen: i.court === 'independent' ? 'As a citizen you could ask judges, who could rule against the government, to examine what you could not see.' : 'As a citizen you could petition a court, and it deferred to the government’s certificate of necessity.' })

  // Accountability
  if (i.oversight === 'internal')
    add({ cause: 'oversight', mechanism: 'accountability', actionId: 'watchman', founding: 'You let the sovereign investigate the Night Lists itself.', citizen: 'Sergeant Ashby would not discuss operations. The Watch had learned that it answered only to itself.' })
  else if (i.oversight === 'amnesty')
    add({ cause: 'oversight', mechanism: 'accountability', actionId: 'watchman', founding: 'You sealed the Night Lists with an amnesty.', citizen: 'Sergeant Ashby referred to what had been “concluded”. The amnesty brought peace and left no precedent for questioning the Watch.' })
  else
    add({ cause: 'oversight', mechanism: 'accountability', actionId: 'watchman', founding: i.oversight === 'public' ? 'You opened the Night Lists to the public.' : 'You subjected the Watch to judicial review.', citizen: 'Sergeant Ashby was willing to tell you what he knew. The Watch had learned it could be questioned.' })
  if (i.emergency === 'standing')
    add({ cause: 'oversight', mechanism: 'accountability', actionId: 'assembly', founding: 'You left the emergency powers standing.', citizen: 'Under the Standing Powers the Edict suspended the assemblies, so the public debate you might have joined did not take place.' })
  else if (hasAssembly(s))
    add({ cause: 'oversight', mechanism: 'accountability', actionId: 'assembly', founding: i.emergency === 'sunset' ? 'You attached a sunset to the emergency powers.' : 'You made emergency powers subject to periodic review.', citizen: i.emergency === 'sunset' ? 'The Edict had to be confirmed in open session, and you could hear both sides argue it.' : 'The assemblies were not suspended, so you could hear the Edict argued, though its confirmation lay with the judges’ closed review.' })

  const m = challengeMechanism(s)
  const remF: Record<string, string> = {
    petition: 'You gave citizens the right of petition, with the sovereign’s answer final.',
    election: 'You established periodic elections.',
    recall: 'You gave the Assembly the power of recall.',
    review: 'You established constitutional review.',
  }
  const remC: Record<string, string> = {
    'review-strong': 'As a citizen you had both a right to challenge the Edict and an institution able to act on it.',
    'review-weak': 'As a citizen you had a right of review, but the body that heard it was answerable to the government.',
    recall: i.emergency === 'standing' ? 'As a citizen you had the right of recall, and the Standing Powers had suspended the Assembly that would exercise it.' : 'As a citizen you could act with others to remove those responsible. Whether you should depended on what you could find out.',
    election: 'As a citizen you could vote the government out, in four years.',
    petition: 'As a citizen you could ask the government to reconsider. It would decide whether it had erred.',
  }
  if (i.remedy) add({ cause: 'remedy', mechanism: 'accountability', founding: remF[i.remedy], citizen: remC[m.kind] })
  return out
}

/** Everything the citizen screen may show. Contains no Layer-A values and no reliability ratings. */
export function citizenView(s: GameState) {
  const c = s.citizen!
  return {
    name: s.name,
    year: s.year,
    persona: PERSONA,
    sovereign: sovName(s),
    attention: c.attention,
    attentionMax: c.attentionMax,
    actions: ACTIONS.map((a) => ({ ...a, status: actionStatus(s, a.id), taken: c.taken.includes(a.id), attempted: c.attempted.includes(a.id) })),
    evidence: c.evidence.map((e) => ({ id: e.id, actionId: e.actionId, source: e.source, title: e.title, body: e.body })),
    rated: c.rated,
    judgments: c.judgments,
    finals: finalActions(s),
    decided: c.finalAction,
  }
}
export type CitizenView = ReturnType<typeof citizenView>
