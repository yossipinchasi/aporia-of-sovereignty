/**
 * Generates docs/PLAYTHROUGHS.md from the engine (run: REPORT=1 npx vitest run tests/report.test.ts).
 * The report is produced by the same code paths as play, so it cannot drift from the simulation.
 */
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { STRATEGIES, playStrategy } from '../src/sim/engine'
import { ACTIONS, REALITY_LABEL, actionStatus, challengeMechanism, edictSupport, enterCitizen, finalActions, resolveOutcome, traces, realityWeights } from '../src/sim/citizen'
import { achievementsAndVulnerabilities } from '../src/sim/analysis'
import type { RealityId } from '../src/sim/types'

it.runIf(process.env.REPORT)('writes the comparative playthrough report', () => {
  const out: string[] = []
  out.push('# Comparative playthroughs\n')
  out.push('Generated automatically from the simulation by `tests/report.test.ts` (seed 1789 + strategy index, the same seeds demo mode uses). Each strategy plays the whole founder phase through the normal engine.\n')
  STRATEGIES.forEach((st, idx) => {
    const s = enterCitizen(playStrategy('Report', 1789 + idx, st))
    const r = (x: number) => Math.round(x)
    const w = realityWeights(s)
    const tot = Object.values(w).reduce((a, b) => a + b, 0)
    const { ach, vul } = achievementsAndVulnerabilities(s)
    out.push(`\n## ${idx + 1}. ${st.label}\n`)
    out.push(`${st.description}\n`)
    out.push(`**Choices:** ${Object.entries(s.choices).map(([k, v]) => `${k}=${v}`).join(', ')}\n`)
    out.push(`**Actual (Layer A):** security ${r(s.actual.security)}, prosperity ${r(s.actual.prosperity)}, equity ${r(s.actual.equity)}, concentration ${r(s.actual.concentration)}, misuse of power ${r(s.actual.corruption)}, records ${r(s.actual.records)}, capacity ${r(s.actual.capacity)}, stability ${r(s.actual.stability)}\n`)
    out.push(`**Perceived (Layer B):** security ${r(s.perceived.security)}, prosperity ${r(s.perceived.prosperity)}, fairness ${r(s.perceived.fairness)}, awareness of misuse ${r(s.perceived.awareness)}, trust ${r(s.perceived.trust)}\n`)
    out.push(`**Culture:** inquiry ${r(s.culture.inquiry)}, cohesion ${r(s.culture.cohesion)}, participation ${r(s.culture.participation)}\n`)
    out.push(`**Achievements:** ${ach.join(' ')}  \n**Vulnerabilities:** ${vul.join(' ')}\n`)
    out.push(`**Odds of each reality:** ${(Object.entries(w) as [RealityId, number][]).map(([k, v]) => `${k} ${Math.round((v / tot) * 100)}%`).join(', ')}. **Drawn:** ${REALITY_LABEL[s.citizen!.reality]}.\n`)
    out.push(`**Public support for the Edict:** about ${Math.round(edictSupport(s) / 10)} in 10. **Remedy:** ${challengeMechanism(s).label}.\n`)
    out.push(`**Citizen's information access:**\n`)
    for (const a of ACTIONS) {
      const st2 = actionStatus(s, a.id)
      if (a.id === 'compare') {
        out.push(`- ${a.label}: ${st2.reason?.startsWith('You were taught') ? 'not available (no method taught)' : 'available once two accounts are gathered'}`)
        continue
      }
      out.push(`- ${a.label}: ${st2.available ? 'open' + (st2.note ? ` (${st2.note})` : '') : 'CLOSED: ' + st2.reason}`)
    }
    out.push(`\n**Outcome of each final action in this civilization:**\n`)
    for (const f of finalActions(s)) out.push(`- *${f.label}:* ${resolveOutcome(s, f.id)}`)
    out.push(`\n**Causal traces (${traces(s).length}):**\n`)
    for (const t of traces(s)) out.push(`- ${t.founding} → ${t.citizen}`)
  })
  writeFileSync('docs/PLAYTHROUGHS.md', out.join('\n') + '\n')
})
