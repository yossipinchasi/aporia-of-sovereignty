/**
 * The bridge between the simulation and the physical world.
 *
 * Given the simulation state and a little world progress (whom you have
 * heard), this decides who stands where, what can be interacted with,
 * and what the current objective is. Pure functions, so they are tested
 * directly.
 */
import { ACTS, DECISION_INDEX, type Decision } from '../content/acts'
import { currentDecision } from '../sim/engine'
import { ACTIONS, PERSONA, actionStatus, sovName } from '../sim/citizen'
import type { GameState } from '../sim/types'
import { C } from './art'
import { PLACES, placeName, type V2 } from './layout'
import type { Look } from './Person'

export interface WorldProgress {
  /** counsel heard, keyed `${decisionId}:${who}` */
  heard: string[]
  /** places the citizen has visited (for the minimap) */
  visited: string[]
}

export const emptyProgress = (): WorldProgress => ({ heard: [], visited: [] })

/* ---------- characters ---------- */

const L = (l: Look) => l
export const CHARACTERS: Record<string, Look> = {
  'Corvin Hale': L({ skin: '#D2A57E', hair: '#A08865', tunic: '#7A5A3A', legs: '#4C4A40', trim: C.gold, long: true, beard: true, hat: 'cap', hatColor: C.gold }),
  'Ilsa Marrow': L({ skin: '#E6C3A1', hair: '#4A3523', tunic: C.forestLight, legs: '#3E3A34', long: true, hat: 'coif', hatColor: C.paper, satchel: true }),
  'Old Pell': L({ skin: '#B98560', hair: '#CFC6B8', tunic: '#6F7A5A', legs: '#5A4A38', hat: 'hood', hatColor: '#6F6A55', beard: true, staff: true, height: 0.95 }),
  'Teodor Vane': L({ skin: '#F0D2B6', hair: '#2B2119', tunic: C.ink, legs: '#242824', long: true, hat: 'brim', hatColor: C.ink, trim: C.paper }),
  'Dovan Keel': L({ skin: '#D2A57E', hair: '#1B1612', tunic: '#8E2F2A', legs: '#3E3A34', trim: C.gold, cloak: C.gold, beard: true, hat: 'none' }),
  'Aurel Keel': L({ skin: '#E6C3A1', hair: '#6E4B2C', tunic: '#7E3A2E', legs: '#3E3A34', trim: C.gold, long: true }),
  'Jory Pell': L({ skin: '#B98560', hair: '#4A3523', tunic: C.cloth1, legs: '#5A4A38', hat: 'cap', hatColor: C.terracottaDark }),
  'Wenna Holt': L({ skin: '#8E5F40', hair: '#1B1612', tunic: '#C9B38A', legs: '#5A4A38', long: true, hat: 'coif', hatColor: C.cloth1 }),
  'Maren Ashby': L({ skin: '#E6C3A1', hair: '#6E4B2C', tunic: C.forest, legs: '#2E2A24', cloak: C.forestLight, hat: 'helm' }),
  'Halvard Crane': L({ skin: '#D2A57E', hair: '#CFC6B8', tunic: '#4C4A40', legs: '#2E2A24', cloak: C.terracottaDark, hat: 'helm', beard: true, height: 1.08 }),
  'Highland Delegate': L({ skin: '#B98560', hair: '#4A3523', tunic: '#6E6A55', legs: '#4C4A40', cloak: '#8C6B4A', hat: 'hood', hatColor: '#8C6B4A', beard: true }),
  'Sabine Vane': L({ skin: '#F0D2B6', hair: '#A08865', tunic: '#5E6A6E', legs: '#3E3A34', long: true, trim: C.paper, satchel: true }),
  'Wren Marrow': L({ skin: '#E6C3A1', hair: '#6E4B2C', tunic: C.cloth2, legs: '#5A4A38', hat: 'none', satchel: true, height: 0.94 }),
  // the citizen's generation
  'Bettany Pell': L({ skin: '#D2A57E', hair: '#6E4B2C', tunic: '#9E8E74', legs: '#5A4A38', long: true, hat: 'coif', hatColor: C.paper }),
  'Sergeant Tobin Ashby': L({ skin: '#E6C3A1', hair: '#4A3523', tunic: C.forest, legs: '#2E2A24', hat: 'helm', cloak: C.forestLight }),
  'Harbour clerk': L({ skin: '#B98560', hair: '#2B2119', tunic: '#5E6A6E', legs: '#3E3A34', satchel: true, hat: 'cap', hatColor: '#5E6A6E' }),
  'Keeper of Records': L({ skin: '#F0D2B6', hair: '#CFC6B8', tunic: C.ink, legs: '#242824', long: true, trim: C.gold }),
  'Gazette seller': L({ skin: '#D2A57E', hair: '#4A3523', tunic: '#C9B38A', legs: '#5A4A38', hat: 'cap', hatColor: C.cloth1, satchel: true }),
  'Librarian': L({ skin: '#E6C3A1', hair: '#A08865', tunic: C.forestLight, legs: '#3E3A34', long: true, hat: 'coif', hatColor: C.forest }),
  'Clerk of the court': L({ skin: '#8E5F40', hair: '#1B1612', tunic: '#3E3A34', legs: '#242824', long: true, trim: C.paper }),
  'Speaker of the Assembly': L({ skin: '#D2A57E', hair: '#CFC6B8', tunic: C.cloth1, legs: '#4C4A40', long: true, beard: true }),
  'Market neighbours': L({ skin: '#B98560', hair: '#4A3523', tunic: '#8C6B4A', legs: '#5A4A38', hat: 'brim', hatColor: '#8C6B4A' }),
}

export const FOUNDER_LOOK: Look = { skin: '#E6C3A1', hair: '#3A2A1E', tunic: '#EDE4D0', legs: '#4C4A40', trim: C.gold, cloak: C.forest, hat: 'none' }
export const CITIZEN_LOOK: Look = { skin: '#E6C3A1', hair: '#6E4B2C', tunic: C.cloth1, legs: '#4C4A40', trim: C.paper, long: true, satchel: true, hat: 'none', height: 0.96 }

export function lookFor(who: string): Look {
  return CHARACTERS[who] ?? { skin: '#D2A57E', hair: '#4A3523', tunic: '#9E8E74', legs: '#5A4A38' }
}

/* ---------- placement helpers ---------- */

function outward(placeId: string): V2 {
  const p = PLACES[placeId]
  const dx = p.door[0] - p.focus[0]
  const dz = p.door[1] - p.focus[1]
  const d = Math.hypot(dx, dz) || 1
  return [dx / d, dz / d]
}

/** Points in front of a place's door: `along` units out, `side` units to the side. */
export function frontOf(placeId: string, along: number, side: number): V2 {
  const p = PLACES[placeId]
  const [ox, oz] = outward(placeId)
  return [p.door[0] + ox * along - oz * side, p.door[1] + oz * along + ox * side]
}

/** Where a decision is made. */
export function decisionPlace(d: Decision): string {
  return d.focus in PLACES ? d.focus : 'hall'
}

const INQUIRY_PLACES: [RegExp, string][] = [
  [/ford|bridge|river/i, 'granary'],
  [/school|child|teach|lesson|read|curricul|class|tale|story|myth|stone/i, 'academy'],
  [/grain|granar|harvest|famine|stor/i, 'granary'],
  [/harbour|ship|pilot|ferry|dock|charter|merchant|trade|toll/i, 'harbour'],
  [/market|price|stall|sell/i, 'market'],
  [/watch|list|night|captain|guard|crane|ashby/i, 'watch'],
  [/record|archive|ledger|file|paper|press|gazette/i, 'archive'],
  [/court|judge|tribunal|appeal/i, 'tribunal'],
  [/raid|highland|pass|wall|border/i, 'walls'],
  [/law|council|elder|house|assembly|vote/i, 'hall'],
]
const FALLBACK = ['stones', 'market', 'harbour', 'granary', 'watch', 'academy', 'archive', 'assembly', 'tribunal']

export function inquiryPlace(label: string, decisionPlaceId: string, k: number): string {
  for (const [re, id] of INQUIRY_PLACES) if (re.test(label) && id !== decisionPlaceId) return id
  const opts = FALLBACK.filter((f) => f !== decisionPlaceId)
  return opts[k % opts.length]
}

/* ---------- what exists in the world right now ---------- */

export type InteractKind = 'counsel' | 'inquiry' | 'decree' | 'winter' | 'notice' | 'action' | 'decide' | 'citizen-npc' | 'ambient'

export interface Interactable {
  id: string
  kind: InteractKind
  pos: V2
  /** how close you must be */
  r: number
  prompt: string
  /** shown as a beacon/marker */
  marker?: 'objective' | 'talk' | 'inspect' | 'closed' | 'done'
  payload?: string
}

export interface Npc {
  id: string
  name: string
  role: string
  look: Look
  pos: V2
  /** speaks when interacted with */
  interact?: string
  marker?: Interactable['marker']
}

export interface Objective {
  title: string
  detail?: string
  target?: V2
  placeId?: string
}

export function counselKey(d: Decision, who: string) {
  return `${d.id}:${who}`
}

export interface Scene {
  npcs: Npc[]
  items: Interactable[]
  objective: Objective
}

const roleOf = (r: string | ((s: GameState) => string), s: GameState) => (typeof r === 'function' ? r(s) : r)

export function scene(s: GameState, w: WorldProgress): Scene {
  if (s.phase === 'founder') return founderScene(s, w)
  if (s.phase === 'reversal') return reversalScene(s)
  if (s.phase === 'citizen') return citizenScene(s, w)
  return { npcs: [], items: [], objective: { title: '' } }
}

function founderScene(s: GameState, w: WorldProgress): Scene {
  const st = s.founder.stage
  const act = ACTS[s.founder.act]
  const d = currentDecision(s)
  const npcs: Npc[] = []
  const items: Interactable[] = []
  if (st === 'allocate')
    return {
      npcs,
      items,
      objective: { title: 'Fund the institutions', detail: 'Open the governance view (G) and divide the treasury before the years pass.' },
    }
  if (st === 'interlude') return { npcs, items, objective: { title: 'A generation passes' } }
  if (!d) return { npcs, items, objective: { title: act?.title ?? '' } }
  const place = decisionPlace(d)
  const pname = placeName(place, s)
  if (st === 'consequence') return { npcs, items, objective: { title: d.title, detail: 'The decree takes effect.' } }

  // counsel gathers in front of the place where the decision will be made
  const sides = d.counsel.length === 1 ? [0] : d.counsel.length === 2 ? [-4.5, 4.5] : [-6, 0, 6]
  let heard = 0
  d.counsel.forEach((c, k) => {
    const key = counselKey(d, c.who)
    const has = w.heard.includes(key)
    if (has) heard++
    npcs.push({
      id: `counsel:${key}`,
      name: c.who,
      role: roleOf(c.role, s),
      look: lookFor(c.who),
      pos: frontOf(place, k === 1 && sides.length === 3 ? 8.5 : 6, sides[k]),
      interact: key,
      marker: has ? undefined : 'talk',
    })
  })
  const allHeard = heard === d.counsel.length

  // inquiries are out in the city
  const used = s.founder.inquiries
  const left = 2 - used.length
  if (d.kind !== 'dilemma' || true) {
    d.inquiries.forEach((q, k) => {
      if (used.includes(q.id) || left <= 0) return
      const pid = inquiryPlace(q.label, place, k)
      const [x, z] = frontOf(pid, 2.6, k % 2 ? 3 : -3)
      items.push({ id: `inq:${q.id}`, kind: 'inquiry', pos: [x, z], r: 2.4, prompt: q.label, marker: 'inspect', payload: q.id })
    })
  }

  // the decree lectern (or, in winter, the granary doors)
  const dpos = frontOf(place, 2.6, 0)
  if (d.kind === 'dilemma') {
    items.push({ id: 'winter', kind: 'winter', pos: dpos, r: 2.6, prompt: allHeard ? 'Decide the Highlands’ part in the winter' : 'Hear the delegates first', marker: allHeard ? 'objective' : undefined })
  } else {
    items.push({ id: 'decree', kind: 'decree', pos: dpos, r: 2.6, prompt: allHeard ? `Issue the decree: ${d.title}` : 'The council is still waiting to be heard', marker: allHeard ? 'objective' : undefined, payload: d.id })
  }

  const objective: Objective = allHeard
    ? { title: d.kind === 'dilemma' ? 'The Long Winter' : `Decide: ${d.title}`, detail: `Go to the lectern at ${pname}. ${d.question}`, target: dpos, placeId: place }
    : {
        title: s.founder.act === 0 && s.founder.step === 0 && heard === 0 ? 'Meet the Council in the central square' : `Hear the counsel at ${pname}`,
        detail: `${heard} of ${d.counsel.length} heard.${left > 0 ? ` You may also look into ${left === 2 ? 'two' : 'one'} matter${left > 1 ? 's' : ''} in the city first.` : ''}`,
        target: npcs.find((n) => n.marker === 'talk')?.pos ?? dpos,
        placeId: place,
      }
  return { npcs, items, objective }
}

function reversalScene(s: GameState): Scene {
  void s
  const [x, z] = PLACES.noticeboard.door
  return {
    npcs: [
      { id: 'cit:bettany', name: 'Bettany Pell', role: 'Your aunt', look: lookFor('Bettany Pell'), pos: [-25, 38.6], interact: 'reversal-bettany' },
    ],
    items: [{ id: 'notice', kind: 'notice', pos: [x, z], r: 2.4, prompt: 'Read the notice nailed to the board', marker: 'objective' }],
    objective: { title: 'Read the notice by your door', detail: 'Something has been posted on the River Ward board overnight.', target: [x, z], placeId: 'noticeboard' },
  }
}

/** Which character stands at each citizen action, and where. */
export const ACTION_KEEPERS: Record<string, { who: (s: GameState) => string; role: (s: GameState) => string; place: string; along: number; side: number }> = {
  chronicle: { who: () => 'Gazette seller', role: (s) => (s.inst.records === 'broadsheets' ? 'Broadsheets, three for a penny' : 'The City Gazette'), place: 'press', along: 2.6, side: 0 },
  archive: { who: () => 'Keeper of Records', role: (s) => (s.inst.records === 'sealed' ? 'Guardian of the sealed archive' : s.inst.records === 'broadsheets' ? 'Former customs officer' : 'House of Records'), place: 'archive', along: 2.4, side: 2.6 },
  family: { who: () => 'Bettany Pell', role: () => 'Your aunt, Hal’s wife', place: 'riverward', along: 2.2, side: 1.6 },
  watchman: { who: () => 'Sergeant Tobin Ashby', role: () => 'The Watch', place: 'watch', along: 2.4, side: 1.5 },
  harbourmaster: { who: () => 'Harbour clerk', role: (s) => (s.inst.charter === 'houses' ? 'Cass Keel, House Keel' : s.inst.charter === 'people' ? 'Nell Avery, the guild’s clerk' : 'Cass Keel, harbour board'), place: 'harbour', along: 2.4, side: 0 },
  library: { who: () => 'Librarian', role: () => 'The Academy library', place: 'academy', along: 2.4, side: -3 },
  compare: { who: () => 'Librarian', role: () => 'Reading room', place: 'academy', along: 2.4, side: 3 },
  tribunal: { who: () => 'Clerk of the court', role: (s) => placeName('tribunal', s), place: 'tribunal', along: 2.4, side: 0 },
  assembly: { who: () => 'Speaker of the Assembly', role: () => 'The Assembly Square', place: 'assembly', along: 3.4, side: 0 },
  neighbors: { who: () => 'Market neighbours', role: () => 'Talk in the market', place: 'market', along: 2.6, side: 0 },
}

function citizenScene(s: GameState, w: WorldProgress): Scene {
  const c = s.citizen!
  const npcs: Npc[] = []
  const items: Interactable[] = []
  const seen = new Set<string>()
  for (const a of ACTIONS) {
    const k = ACTION_KEEPERS[a.id]
    if (!k) continue
    const st = actionStatus(s, a.id)
    const taken = c.taken.includes(a.id)
    const attempted = c.attempted.includes(a.id)
    const pos = frontOf(k.place, k.along, k.side)
    const name = k.who(s)
    const marker: Interactable['marker'] = taken ? 'done' : !st.available && attempted ? 'closed' : 'talk'
    const npcKey = `${name}@${k.place}:${a.id === 'compare' ? 'c' : ''}`
    if (!seen.has(npcKey)) {
      seen.add(npcKey)
      npcs.push({ id: `keeper:${a.id}`, name: a.id === 'compare' ? 'Reading room' : name, role: k.role(s), look: lookFor(name), pos, interact: `action:${a.id}`, marker })
    }
    if (a.id === 'compare') {
      // the reading room is a desk, not a person
      npcs.pop()
      items.push({ id: `action:${a.id}`, kind: 'action', pos, r: 2.4, prompt: `${a.label} · ${a.cost} day`, marker: taken ? 'done' : 'inspect', payload: a.id })
    }
  }
  const [nx, nz] = PLACES.noticeboard.door
  items.push({ id: 'decide', kind: 'decide', pos: [nx, nz], r: 2.4, prompt: c.attention <= 0 ? 'The Edict is confirmed tomorrow. Decide what you will do.' : 'Decide what you will do (ends the investigation)', marker: c.attention <= 0 ? 'objective' : undefined })
  const visitedAny = c.taken.filter((t) => t !== 'compare').length
  const objective: Objective =
    c.attention <= 0
      ? { title: 'Decide what you will do', detail: 'Your days are spent. Return to the notice board in the River Ward.', target: [nx, nz], placeId: 'noticeboard' }
      : {
          title: 'Find out what lies behind the Edict',
          detail:
            visitedAny === 0
              ? `You have ${c.attention} days before the Edict is confirmed. Go where you think you can learn something. Press J for your journal.`
              : `${c.attention} day${c.attention === 1 ? '' : 's'} left. Revise your judgment in the journal (J) as you learn.`,
        }
  void w
  void sovName
  void PERSONA
  return { npcs, items, objective }
}

export function decisionById(id: string) {
  return DECISION_INDEX[id]
}
