/**
 * Everyone the game puts in the world must stand where the player can reach
 * them, at every step of every preset strategy, and close to where the story
 * says they are.
 */
import { describe, expect, it } from 'vitest'
import { STRATEGIES, allocate, choose, currentDecision, endInterlude, newGame, proceed, winterMove } from '../src/sim/engine'
import { enterCitizen, recordJudgment } from '../src/sim/citizen'
import { buildWalk, findPath, isBlocked, nearestFree, walkSig, type Walk } from '../src/game/layout'
import { emptyProgress, scene } from '../src/game/quests'
import type { GameState } from '../src/sim/types'

function check(s: GameState, walks: Map<string, Walk>, where: string) {
  const sig = walkSig(s)
  if (!walks.has(sig)) walks.set(sig, buildWalk(s))
  const w = walks.get(sig)!
  const sc = scene(s, emptyProgress())
  for (const t of [...sc.npcs, ...sc.items]) {
    const [x, z] = nearestFree(w, t.pos[0], t.pos[1])
    expect(isBlocked(w, x, z), `${where}: ${t.id} stands in a wall`).toBe(false)
    expect(Math.hypot(x - t.pos[0], z - t.pos[1]), `${where}: ${t.id} had to be moved far`).toBeLessThan(4)
    expect(findPath(w, [0, 2], [x, z]), `${where}: ${t.id} unreachable`).not.toBeNull()
  }
  return sc
}

describe('the people and objects of the world', () => {
  for (const strat of STRATEGIES) {
    it(`are all reachable throughout: ${strat.label}`, () => {
      const walks = new Map<string, Walk>()
      let s = newGame('T', 5)
      let steps = 0
      while (s.phase === 'founder' && steps++ < 200) {
        const f = s.founder
        if (f.stage === 'counsel') {
          const sc = check(s, walks, `act ${f.act} counsel`)
          expect(sc.objective.title.length).toBeGreaterThan(0)
          const d = currentDecision(s)!
          s = d.kind === 'dilemma' ? winterMove(s, strat.winter[s.winter.length] ?? 'keep') : choose(s, strat.choices[d.id])
        } else if (f.stage === 'consequence') s = proceed(s)
        else if (f.stage === 'allocate') s = allocate(s, strat.allocation(s, f.act))
        else s = endInterlude(s)
      }
      expect(s.phase).toBe('reversal')
      check(s, walks, 'reversal')
      s = enterCitizen(recordJudgment(s, 'undetermined', 50, 'initial'))
      const sc = check(s, walks, 'citizen')
      expect(sc.npcs.length).toBeGreaterThan(5)
    })
  }
})
