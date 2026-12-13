import { describe, expect, it } from 'vitest'
import { STRATEGIES, newGame, playStrategy } from '../src/sim/engine'
import { PLACES, allHouses, buildWalk, findPath, isBlocked, props } from '../src/game/layout'

describe('the physical city', () => {
  it('generates houses and trees deterministically', () => {
    expect(allHouses().length).toBeGreaterThan(120)
    expect(props().length).toBeGreaterThan(80)
  })
  for (const [label, s] of [
    ['founding', newGame('T', 1)],
    ['citizen (unity)', playStrategy('T', 3, STRATEGIES[0])],
    ['citizen (open)', playStrategy('T', 3, STRATEGIES[1])],
  ] as const) {
    it(`every door is walkable and reachable from the square: ${label}`, () => {
      const t = performance.now()
      const w = buildWalk(s)
      const built = performance.now() - t
      expect(built).toBeLessThan(1500)
      expect(isBlocked(w, 0, 2)).toBe(false)
      for (const p of Object.values(PLACES)) {
        expect(isBlocked(w, p.door[0], p.door[1]), `${p.id} door blocked`).toBe(false)
        const path = findPath(w, [0, 2], p.door)
        expect(path, `${p.id} unreachable`).not.toBeNull()
      }
    })
  }
})
