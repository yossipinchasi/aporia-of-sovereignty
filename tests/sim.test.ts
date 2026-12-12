import { describe, expect, it } from 'vitest'
import { ACTS } from '../src/content/acts'
import { EVENTS } from '../src/content/events'
import { COMPANION_INDEX } from '../src/content/companion'
import { STRATEGIES, playStrategy, newGame, choose, inquire, proceed, currentDecision, winterMove, allocate, budgetFor } from '../src/sim/engine'
import { ACTIONS, actionStatus, citizenView, decide, enterCitizen, recordJudgment, takeAction, traces, realityWeights, edictSupport } from '../src/sim/citizen'
import { causalDiagram, foundations } from '../src/sim/analysis'
import type { GameState } from '../src/sim/types'

const play = (id: string, seed = 7) => enterCitizen(playStrategy('Testopolis', seed, STRATEGIES.find((s) => s.id === id)!, true))

describe('determinism', () => {
  it('same seed and inputs produce identical state', () => {
    for (const st of STRATEGIES) {
      const a = playStrategy('A', 42, st)
      const b = playStrategy('A', 42, st)
      expect(JSON.stringify(a)).toEqual(JSON.stringify(b))
    }
  })
})

describe('founder phase', () => {
  it('every strategy reaches the citizen phase with all decisions made', () => {
    for (const st of STRATEGIES) {
      const s = play(st.id)
      expect(s.phase).toBe('citizen')
      for (const a of ACTS) for (const d of a.decisions) expect(s.choices[d.id], `${st.id}:${d.id}`).toBeTruthy()
      expect(s.allocations.length).toBe(ACTS.length)
      expect(s.winter.length).toBe(3)
    }
  })

  it('every decision is read by at least one later event or citizen trace', () => {
    const fromEvents = new Set(EVENTS.flatMap((e) => e.deps))
    const fromTraces = new Set<string>()
    for (const st of STRATEGIES) for (const t of traces(play(st.id))) fromTraces.add(t.cause)
    for (const a of ACTS)
      for (const d of a.decisions) {
        if (d.id === 'winter') continue // affects state directly (security/threat) and the act III sovereign choice
        expect(fromEvents.has(d.id) || fromTraces.has(d.id), d.id).toBe(true)
      }
  })

  it('major institutional decisions affect multiple later events or traces', () => {
    const count: Record<string, number> = {}
    for (const e of EVENTS) for (const d of e.deps) count[d] = (count[d] ?? 0) + 1
    for (const st of STRATEGIES) for (const t of traces(play(st.id))) count[t.cause] = (count[t.cause] ?? 0) + 0.2
    for (const d of ['academy', 'records', 'sovereign', 'court', 'oversight', 'remedy']) expect(count[d], d).toBeGreaterThanOrEqual(2)
  })

  it('no option is free: every option has at least one cost in its immediate effects', () => {
    const neg = (o: unknown): boolean => {
      if (typeof o === 'number') return o < 0
      if (o && typeof o === 'object') return Object.values(o).some(neg)
      return false
    }
    for (const a of ACTS) for (const d of a.decisions) for (const o of d.options) expect(neg(o.effect), `${d.id}:${o.id}`).toBe(true)
  })

  it('honest disclosure is not automatically rewarded', () => {
    const fired = new Set<string>()
    for (const st of STRATEGIES)
      for (let seed = 1; seed < 6; seed++) {
        const s = playStrategy('D', seed, { ...st, choices: { ...st.choices, granary: 'disclosed' } })
        s.fired.forEach((f) => fired.add(f))
      }
    expect(fired.has('granary-run')).toBe(true)
    expect(fired.has('granary-vindicated')).toBe(true)
  })

  it('every decision has a companion entry', () => {
    for (const a of ACTS) for (const d of a.decisions) expect(COMPANION_INDEX[d.companion], d.id).toBeTruthy()
  })

  it('inquiries are limited per decision', () => {
    let s = newGame('X', 1)
    const d = currentDecision(s)!
    for (const q of d.inquiries) s = inquire(s, q.id)
    expect(s.founder.inquiries.length).toBe(2)
  })

  it('rejects invalid allocations', () => {
    let s = newGame('X', 1)
    for (const opt of ['guardians', 'civic', 'sacred']) {
      s = choose(s, opt)
      s = proceed(s)
    }
    expect(s.founder.stage).toBe('allocate')
    const bad = allocate(s, { watch: 99, academy: 0, market: 0, archive: 0 })
    expect(bad).toBe(s)
    const b = budgetFor(s)
    const ok = allocate(s, { watch: b, academy: 0, market: 0, archive: 0 })
    expect(ok.founder.stage).toBe('interlude')
  })

  it('winter dilemma resolves after three moves', () => {
    const s = playStrategy('W', 3, STRATEGIES[0])
    expect(s.choices.winter.split(',').length).toBe(3)
    void winterMove
  })
})

describe('two realities', () => {
  it('managed disclosure makes perceived security exceed actual', () => {
    const s = play('unity')
    expect(s.perceived.security).toBeGreaterThan(s.actual.security)
  })
  it('perceived and actual diverge differently across strategies', () => {
    const gaps = STRATEGIES.map((st) => {
      const s = play(st.id)
      return Math.round(s.perceived.security - s.actual.security)
    })
    expect(new Set(gaps).size).toBeGreaterThan(2)
  })
})

describe('citizen phase', () => {
  it('citizen view exposes no actual-condition values or reliability', () => {
    for (const st of STRATEGIES) {
      let s = play(st.id)
      for (const a of ACTIONS) s = takeAction(s, a.id)
      const v = JSON.stringify(citizenView(s))
      expect(v).not.toMatch(/reliability|"actual"|corruption|concentration|"reality"/)
      for (const k of ['sound', 'unreliable']) expect(v.includes(`"${k}"`)).toBe(false)
    }
  })

  it('information access differs meaningfully across the five strategies', () => {
    const sigs = STRATEGIES.map((st) => {
      const s = play(st.id)
      return ACTIONS.map((a) => {
        const st = actionStatus(s, a.id)
        return (st.available ? '1' : '0') + (st.note ?? '') + (st.reason ?? '')
      }).join('|')
    })
    expect(new Set(sigs).size).toBe(5)
  })

  it('sealed records close the archive; open records open it', () => {
    expect(actionStatus(play('unity'), 'archive').available).toBe(false)
    expect(actionStatus(play('open'), 'archive').available).toBe(true)
  })

  it('rights without records: recall exists, archive does not', () => {
    const s = play('rights')
    expect(actionStatus(s, 'archive').available).toBe(false)
    expect(s.inst.remedy).toBe('recall')
  })

  it('records without remedies: archive open, no tribunal, petition only', () => {
    const s = play('records')
    expect(actionStatus(s, 'archive').available).toBe(true)
    expect(actionStatus(s, 'tribunal').available).toBe(false)
    expect(s.inst.remedy).toBe('petition')
  })

  it('attention is limited and spent', () => {
    let s = play('open')
    for (const a of ACTIONS) s = takeAction(s, a.id)
    expect(s.citizen!.attention).toBeGreaterThanOrEqual(0)
    expect(s.citizen!.taken.length).toBeLessThan(ACTIONS.length + 1)
  })

  it('every reality is reachable and none dominates all civilizations', () => {
    const seen = new Set<string>()
    for (const st of STRATEGIES) for (let seed = 1; seed < 60; seed++) seen.add(playStrategy('R', seed, st).citizen!.reality)
    expect(seen.size).toBe(6)
  })

  it('the government is not secretly guilty in most open-civ playthroughs', () => {
    let guilty = 0
    const N = 60
    for (let seed = 1; seed <= N; seed++) {
      const r = playStrategy('G', seed, STRATEGIES[1]).citizen!.reality
      if (r === 'pretext') guilty++
    }
    expect(guilty / N).toBeLessThan(0.3)
  })

  it('centralized civilizations can produce a justified reality', () => {
    let found = false
    for (let seed = 1; seed < 80 && !found; seed++) if (playStrategy('C', seed, STRATEGIES[0]).citizen!.reality === 'justified') found = true
    expect(found).toBe(true)
  })

  it('judgments are recorded and final decision produces an outcome', () => {
    let s = play('mixed')
    s = recordJudgment(s, 'undetermined', 30, 'initial')
    s = takeAction(s, 'archive')
    s = recordJudgment(s, 'justified', 60, 'revision')
    s = recordJudgment(s, 'justified', 60, 'final')
    s = decide(s, 'challenge')
    expect(s.phase).toBe('revelation')
    expect(s.citizen!.outcome).toBeTruthy()
    expect(s.citizen!.judgments.length).toBe(3)
  })

  it('traces only cite decisions that were actually made', () => {
    for (const st of STRATEGIES) {
      const s = play(st.id)
      for (const t of traces(s)) if (t.cause !== 'alloc') expect(s.choices[t.cause], t.cause).toBeTruthy()
    }
  })

  it('causal diagram edges reference existing nodes', () => {
    const d = causalDiagram(play('mixed'))
    const ids = new Set(d.nodes.map((n) => n.id))
    for (const e of d.edges) {
      expect(ids.has(e.from)).toBe(true)
      expect(ids.has(e.to)).toBe(true)
    }
    expect(foundations(play('mixed')).length).toBe(11)
  })

  it('public support for the Edict varies by civilization', () => {
    const vals = STRATEGIES.map((st) => Math.round(edictSupport(play(st.id))))
    expect(Math.max(...vals) - Math.min(...vals)).toBeGreaterThan(8)
  })

  it('reality weights respond to institutions', () => {
    const u = realityWeights(play('unity'))
    const o = realityWeights(play('open'))
    expect(u.pretext).toBeGreaterThan(o.pretext)
    expect(o.conflicting).toBeGreaterThan(u.conflicting)
  })
})

export type { GameState }
