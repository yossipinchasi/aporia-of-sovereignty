/**
 * The Laboratory: a controlled comparison. Two civilizations face the same
 * underlying reality behind the Harbour Edict. The facts are held constant;
 * only the institutions differ. What changes is what a citizen can learn and do.
 */
import { useMemo, useState } from 'react'
import { STRATEGIES, playStrategy } from '../sim/engine'
import { ACTIONS, REALITY_LABEL, actionStatus, beginCitizen, challengeMechanism, edictSupport, enterCitizen, finalActions, recordJudgment, takeAction } from '../sim/citizen'
import { foundations } from '../sim/analysis'
import type { GameState, RealityId } from '../sim/types'

function build(stratId: string, reality: RealityId): GameState {
  const strat = STRATEGIES.find((s) => s.id === stratId)!
  let g = playStrategy('Laboratory', 4242, strat)
  g = beginCitizen({ ...g, forcedReality: reality, citizen: null })
  g = enterCitizen(recordJudgment(g, 'undetermined', 50, 'initial'))
  // a citizen with unlimited time, to show everything this city makes available
  g = { ...g, citizen: { ...g.citizen!, attention: 99, attentionMax: 99 } }
  for (const a of ACTIONS) if (a.id !== 'compare') g = takeAction(g, a.id)
  g = takeAction(g, 'compare')
  return g
}

export function Laboratory({ onBack }: { onBack: () => void }) {
  const [a, setA] = useState(STRATEGIES[3].id)
  const [b, setB] = useState(STRATEGIES[4].id)
  const [r, setR] = useState<RealityId>('pretext')
  const A = useMemo(() => build(a, r), [a, r])
  const B = useMemo(() => build(b, r), [b, r])
  return (
    <main className="g-lab">
      <header>
        <div className="g-eyebrow">Professor mode · controlled comparison</div>
        <h1>The Laboratory</h1>
        <p>
          Two civilizations, one set of facts. The reality behind the Harbour Edict is fixed; only the founding institutions differ. Each column shows what a citizen of that city, given unlimited time, could find out, what doors stayed shut, and what remedies were left. These are the simulation’s assumptions made visible, not empirical claims about real states.
        </p>
        <div className="g-lab-controls">
          <label>
            The facts
            <select value={r} onChange={(e) => setR(e.target.value as RealityId)}>
              {(Object.keys(REALITY_LABEL) as RealityId[]).map((k) => (
                <option key={k} value={k}>
                  {REALITY_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <button className="g-btn ghost" onClick={onBack}>
            Back to title
          </button>
        </div>
      </header>
      <div className="g-lab-cols">
        {[
          [a, setA, A],
          [b, setB, B],
        ].map(([id, setId, g], k) => (
          <Column key={k} id={id as string} setId={setId as (v: string) => void} g={g as GameState} />
        ))}
      </div>
    </main>
  )
}

function Column({ id, setId, g }: { id: string; setId: (v: string) => void; g: GameState }) {
  const strat = STRATEGIES.find((s) => s.id === id)!
  const f = foundations(g)
  const c = g.citizen!
  const sup = Math.round(edictSupport(g))
  const mech = challengeMechanism(g)
  const ev = c.evidence.filter((e) => e.actionId !== 'notice')
  return (
    <section className="g-lab-col">
      <select aria-label="Civilization" value={id} onChange={(e) => setId(e.target.value)}>
        {STRATEGIES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <p className="g-muted">{strat.description}</p>
      <h3>Founding</h3>
      <ul className="g-lab-found">
        {f.map((x) => (
          <li key={x.decision}>
            <span>{x.title}</span>
            <b>{x.choice}</b>
          </li>
        ))}
      </ul>
      <h3>What the citizen could do</h3>
      <ul className="g-lab-access">
        {ACTIONS.map((a) => {
          const st = actionStatus({ ...g, citizen: { ...c, evidence: c.evidence.slice(0, 3) } }, a.id)
          const open = c.taken.includes(a.id)
          return (
            <li key={a.id} className={open ? 'open' : 'shut'}>
              <b>{open ? 'Open' : 'Shut'}</b> {a.label}
              {!open && st.reason && <span>{st.reason}</span>}
            </li>
          )
        })}
      </ul>
      <h3>What they would have read ({ev.length} accounts)</h3>
      <ul className="g-lab-ev">
        {ev.map((e) => (
          <li key={e.id}>
            <i>{e.source}</i> {e.title}
          </li>
        ))}
      </ul>
      <h3>Public opinion and remedy</h3>
      <p>
        About <b>{Math.round(sup / 10)} in 10</b> citizens support the Edict. Strongest lawful remedy: <b>{mech.label}</b>. {mech.detail}
      </p>
      <p className="g-muted">Options left to the citizen: {finalActions(g).map((x) => x.label).join(' · ')}</p>
    </section>
  )
}
