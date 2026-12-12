/**
 * Core types for the simulation.
 *
 * The numbers here are the bookkeeping of a thought experiment, not
 * measurements of real political behaviour. Legitimacy is never scored.
 */

/** Layer A: what is actually the case in the fictional world. 0–100. */
export interface Actual {
  security: number // real protection from external and internal violence
  prosperity: number // real material abundance
  equity: number // how evenly resources are distributed
  stability: number // institutional continuity
  concentration: number // how concentrated political power is
  corruption: number // misuse of entrusted power
  education: number // quality of instruction (not its content)
  records: number // completeness of the preserved record
  capacity: number // the state's ability to act effectively
  threat: number // real danger facing the city
}

/** Layer B: what citizens believe. 0–100. Aggregated from groups. */
export interface Perceived {
  security: number
  prosperity: number
  trust: number
  fairness: number
  institutions: number // belief in political institutions
  awareness: number // awareness of government misconduct
  infoConfidence: number // confidence in public information
}

/** The intellectual and civic culture that frames judgment. 0–100. */
export interface Culture {
  inquiry: number // habits of independent inquiry
  cohesion: number // shared civic identity
  diversity: number // range of ideas citizens meet in education
  participation: number // willingness and practice of taking part
  dependence: number // economic dependence on the state / great houses
}

export type Rule = 'guardians' | 'elders' | 'assembly' | 'mixed'
export type Academy = 'civic' | 'open' | 'disputation'
export type Story = 'sacred' | 'framed' | 'open' | 'shelved'
export type Charter = 'people' | 'houses' | 'balance'
export type Granary = 'disclosed' | 'managed' | 'quiet'
export type Records = 'open' | 'state' | 'sealed' | 'broadsheets'
export type Sovereign = 'protector' | 'council' | 'league'
export type Court = 'none' | 'subordinate' | 'independent'
export type Oversight = 'internal' | 'tribunal' | 'public' | 'amnesty'
export type Emergency = 'standing' | 'reviewed' | 'sunset'
export type Remedy = 'petition' | 'election' | 'recall' | 'review'

export interface Institutions {
  rule: Rule | null
  academy: Academy | null
  story: Story | null
  charter: Charter | null
  granary: Granary | null
  records: Records | null
  sovereign: Sovereign | null
  court: Court | null
  oversight: Oversight | null
  emergency: Emergency | null
  remedy: Remedy | null
}

export type Pillar = 'watch' | 'academy' | 'market' | 'archive'
export type Allocation = Record<Pillar, number>

export type GroupId =
  | 'workers'
  | 'merchants'
  | 'educators'
  | 'officials'
  | 'watch'
  | 'houses'
  | 'associations'
  | 'scholars'

export interface Group {
  id: GroupId
  name: string
  /** share of the population, sums to ~1 */
  weight: number
  /** how directly the group can see actual conditions (0–1) */
  access: number
  /** trust in government (0–100) */
  trust: number
  /** belief that government acts within its trust (0–100) */
  belief: number
  /** willingness to act politically (0–100) */
  voice: number
  /** dependence on state or great houses (0–100) */
  dependence: number
  /** the frame through which the group reads authority */
  frame: 'civic' | 'critical' | 'mixed'
}

export interface LogEntry {
  era: number
  year: number
  kind: 'decision' | 'allocation' | 'event' | 'inquiry' | 'era'
  id: string
  title: string
  text: string
}

export interface FounderState {
  /** index into ACTS */
  act: number
  /** index into the act's decisions; equals decisions.length when allocating */
  step: number
  /** stage within a step */
  stage: 'counsel' | 'consequence' | 'allocate' | 'interlude'
  /** inquiries performed for current decision */
  inquiries: string[]
  /** last consequence shown */
  lastOption: string | null
  /** events that fired in the most recent interlude */
  interlude: string[]
}

export type Move = 'share' | 'keep'
export interface WinterRound {
  highlands: Move
  river: Move
  harbour: Move
  raid: 'repelled' | 'highlands' | 'river' | 'harbour' | 'everywhere'
  /** grain retained by each district this month (relative units) */
  payoff: { highlands: number; river: number; harbour: number }
}

export interface GameState {
  version: 3
  seed: number
  name: string
  year: number
  actual: Actual
  perceived: Perceived
  culture: Culture
  inst: Institutions
  groups: Group[]
  /** decisionId -> optionId */
  choices: Record<string, string>
  allocations: Allocation[]
  winter: WinterRound[]
  /** event ids that have fired */
  fired: string[]
  log: LogEntry[]
  founder: FounderState
  phase: Phase
  citizen: CitizenState | null
  /** for demo mode: force a particular final reality */
  forcedReality?: RealityId
}

export type Phase = 'founder' | 'reversal' | 'citizen' | 'revelation' | 'portrait'

/* ---------- Citizen phase ---------- */

export type RealityId =
  | 'justified'
  | 'excessive'
  | 'mistaken'
  | 'pretext'
  | 'conflicting'
  | 'unknowable'

export type JudgmentId = 'justified' | 'excessive' | 'mistaken' | 'pretext' | 'undetermined'

export interface JudgmentMark {
  at: number // attention spent when recorded
  judgment: JudgmentId
  confidence: number // 0–100, self-reported
  reason: 'initial' | 'revision' | 'final'
}

export interface Evidence {
  id: string
  actionId: string
  source: string
  title: string
  body: string
  /** hidden from the player until the revelation */
  reliability: 'sound' | 'partial' | 'unreliable' | 'framing'
  /** which hypothesis it bears on, for the revelation's analysis */
  bears: Partial<Record<JudgmentId, number>>
}

export interface CitizenState {
  reality: RealityId
  attention: number
  attentionMax: number
  taken: string[]
  /** actions attempted but unavailable */
  attempted: string[]
  evidence: Evidence[]
  /** how the player rated each piece of evidence */
  rated: Record<string, 'credible' | 'doubtful'>
  judgments: JudgmentMark[]
  finalAction: string | null
  outcome: string | null
}

/** A record of how a founding decision shaped the citizen's situation. */
export interface Trace {
  /** decision id whose choice produced this effect */
  cause: string
  /** the citizen-phase mechanism it touched */
  mechanism: 'education' | 'information' | 'sovereignty' | 'accountability' | 'economy'
  /** a sentence describing the founding choice */
  founding: string
  /** a sentence describing what the citizen met */
  citizen: string
  /** whether the player actually encountered it (attempted the action) */
  encountered?: boolean
  actionId?: string
}
