import { useMemo, useState } from 'react'
import { ACTS } from '../content/acts'
import { COMPANION_INDEX } from '../content/companion'
import { JUDGMENT_LABEL, REALITY_LABEL, challengeMechanism } from '../sim/citizen'
import {
  achievementsAndVulnerabilities,
  causalDiagram,
  foundations,
  informationAccess,
  judgmentStory,
  optionLabel,
  perceptionGap,
  realityOdds,
  type HistorySummary,
} from '../sim/analysis'
import { clearHistory, history } from '../sim/save'
import type { GameState } from '../sim/types'

const ACTIONS_FINAL: Record<string, string> = {
  support: 'Spoke for the Edict',
  comply: 'Complied in silence',
  withhold: 'Withheld judgment, demanded the evidence',
  challenge: 'Brought a lawful challenge',
  resist: 'Joined the blockade',
}

export function Portrait({ s, onReplay, onTitle }: { s: GameState; onReplay: () => void; onTitle: () => void }) {
  const f = foundations(s)
  const { ach, vul } = achievementsAndVulnerabilities(s)
  const gaps = perceptionGap(s)
  const access = informationAccess(s)
  const js = judgmentStory(s)
  const odds = realityOdds(s)
  const mech = challengeMechanism(s)
  const [hist, setHist] = useState<HistorySummary[]>(() => history())
  const c = s.citizen!
  return (
    <main className="portrait">
      <div className="portrait-inner">
        <div className="p-cart">
          <div className="smallcaps" style={{ color: 'var(--gold)' }}>
            The Civilization You Created
          </div>
          <h1>{s.name}</h1>
          <div className="italic muted">Founded in Year 1 · Judged in Year {s.year}</div>
        </div>

        <section className="p-sec">
          <h2>
            <span className="n">I</span> A political history
          </h2>
          <p>
            {s.name} began with {optionLabel('rule', s.choices.rule).toLowerCase()} and {optionLabel('academy', s.choices.academy).toLowerCase()}, and its founding story was{' '}
            {{ sacred: 'taught as sacred history', framed: 'taught as a founding story', open: 'replaced in the schools by the documented record', shelved: 'left to households' }[s.choices.story]}. In its second generation it{' '}
            {{ people: 'protected the ferrymen against the Great Houses', houses: 'gave the harbour charter to the Great Houses', balance: 'divided the harbour charter' }[s.choices.charter]},{' '}
            {{ disclosed: 'told the truth about the Lean Years', managed: 'reassured the public through the Lean Years while buying grain in secret', quiet: 'rationed quietly through the Lean Years' }[s.choices.granary]}, and{' '}
            {{ open: 'opened its records to all', state: 'kept its records under government discretion', sealed: 'sealed its records for fifty years', broadsheets: 'traded an archive for a free press' }[s.choices.records]}. The Long Winter ended in{' '}
            {{ protector: 'a Lord Protector', council: 'a High Council', league: 'a League of districts' }[s.choices.sovereign]} and{' '}
            {{ none: 'no court above it', subordinate: 'a court answerable to it', independent: 'an independent Tribunal' }[s.choices.court]}. When the Night Lists came to light, the founder chose{' '}
            {{ internal: 'internal review and standing powers', tribunal: 'judicial inquiry and reviewed powers', public: 'public inquiry and a sunset', amnesty: 'amnesty and a sunset' }[s.choices.oversight]}, and left the people{' '}
            {{ petition: 'the right of petition', election: 'periodic elections', recall: 'the power of recall', review: 'constitutional review' }[s.choices.remedy]}.
          </p>
        </section>

        <section className="p-sec">
          <h2>
            <span className="n">II</span> Foundational decisions and their trade-offs
          </h2>
          <table className="found-table">
            <thead>
              <tr>
                <th>Act</th>
                <th>Decision</th>
                <th>Protected</th>
                <th>Risked</th>
              </tr>
            </thead>
            <tbody>
              {f.map((x) => (
                <tr key={x.decision}>
                  <td className="ph">{x.act}</td>
                  <td>
                    <div className="muted ui">{x.title}</div>
                    <div className="ch">{x.choice}</div>
                  </td>
                  <td className="up">{x.protects}</td>
                  <td className="down">{x.risks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="p-sec p-grid2">
          <div>
            <h2 style={{ fontFamily: 'var(--serif-display)', fontWeight: 500, fontSize: 28, margin: '0 0 8px' }}>
              <span style={{ color: 'var(--gold)' }}>III</span> Achievements
            </h2>
            <ul>
              {ach.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--serif-display)', fontWeight: 500, fontSize: 28, margin: '0 0 8px' }}>
              <span style={{ color: 'var(--gold)' }}>IV</span> Vulnerabilities
            </h2>
            <ul>
              {vul.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="p-sec">
          <h2>
            <span className="n">V</span> Actual conditions and public perception
          </h2>
          <p className="ui muted">
            Dark mark: what was actually the case. Terracotta mark: what citizens believed. The figures are only the simulation’s bookkeeping.
          </p>
          {gaps.map((g) => (
            <div className="gaprow" key={g.label}>
              <span>{g.label}</span>
              <div className="gapbar" role="img" aria-label={`${g.label}: actual ${Math.round(g.actual)}, believed ${Math.round(g.perceived)}`}>
                <div className="span" style={{ left: `${Math.min(g.actual, g.perceived)}%`, width: `${Math.abs(g.perceived - g.actual)}%` }} />
                <div className="mk" style={{ left: `${g.actual}%`, background: 'var(--charcoal)' }} />
                <div className="mk" style={{ left: `${g.perceived}%`, background: 'var(--terracotta)' }} />
              </div>
              <span className={Math.abs(g.gap) > 12 ? 'down' : 'muted'}>{g.gap > 0 ? `+${g.gap}` : g.gap}</span>
            </div>
          ))}
        </section>

        <section className="p-sec p-grid2">
          <div>
            <h2 style={{ fontFamily: 'var(--serif-display)', fontWeight: 500, fontSize: 28, margin: '0 0 8px' }}>
              <span style={{ color: 'var(--gold)' }}>VI</span> The citizen’s access to information
            </h2>
            <ul className="ui" style={{ paddingLeft: 18 }}>
              {access.map((a) => (
                <li key={a.id} style={{ marginBottom: 4 }}>
                  <span className={a.available ? 'up' : 'down'}>{a.available ? 'Open' : 'Closed'}</span>: {a.label}
                  {!a.available && <div className="muted">{a.reason}</div>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--serif-display)', fontWeight: 500, fontSize: 28, margin: '0 0 8px' }}>
              <span style={{ color: 'var(--gold)' }}>VII</span> The citizen’s means of accountability
            </h2>
            <p>
              <b>{mech.label}.</b> {mech.detail}
            </p>
            <p className="ui muted">
              Emergency powers: {{ standing: 'standing, held by the sovereign', reviewed: 'subject to periodic judicial review', sunset: 'lapsing unless renewed in open session' }[s.inst.emergency ?? 'sunset']}. Court:{' '}
              {{ none: 'none above the sovereign', subordinate: 'answerable to the sovereign', independent: 'independent' }[s.inst.court ?? 'none']}.
            </p>
            <h3 className="display" style={{ fontSize: 22, marginTop: 18 }}>
              Your judgment
            </h3>
            <p className="ui">
              {js.marks.map((m, k) => (
                <span key={k}>
                  {k > 0 && ' → '}
                  {JUDGMENT_LABEL[m.judgment]} ({m.confidence}%)
                </span>
              ))}
            </p>
            <p className="ui muted">
              Action: {ACTIONS_FINAL[c.finalAction ?? ''] ?? '—'}. Underlying reality: {REALITY_LABEL[c.reality].toLowerCase()}.
            </p>
          </div>
        </section>

        <section className="p-sec">
          <h2>
            <span className="n">VIII</span> From founding to judgment
          </h2>
          <p className="ui muted">Select any decision, mechanism or encounter to trace its connections. Every link is a dependency the simulation implemented.</p>
          <Diagram s={s} />
        </section>

        <section className="p-sec">
          <h2>
            <span className="n">IX</span> The likelihood of what you faced
          </h2>
          <p className="ui muted">The reality behind the Edict was drawn by chance, but the odds came from the civilization you built. These were the odds in {s.name}:</p>
          {odds
            .sort((a, b) => b.share - a.share)
            .map((o) => (
              <div className="gaprow" key={o.id}>
                <span style={{ fontWeight: o.id === c.reality ? 600 : 400 }}>{o.label}</span>
                <div className="gapbar">
                  <div className="span" style={{ left: 0, width: `${o.share * 100}%`, background: o.id === c.reality ? 'var(--terracotta)' : 'var(--gold-soft)', opacity: 0.9, top: 4, height: 10 }} />
                </div>
                <span className="muted">{Math.round(o.share * 100)}%</span>
              </div>
            ))}
        </section>

        <section className="p-sec">
          <h2>
            <span className="n">X</span> Your decisions and the philosophers
          </h2>
          <p className="ui muted">How particular choices relate to the four thinkers. This does not mean you “are” any of them.</p>
          {(['Plato', 'Machiavelli', 'Hobbes', 'Locke'] as const).map((t) => (
            <div key={t} style={{ marginTop: 18 }}>
              <div className="smallcaps" style={{ color: 'var(--gold)' }}>
                {t}
              </div>
              {f
                .filter((x) => x.thinker === t)
                .map((x) => (
                  <p key={x.decision} style={{ margin: '6px 0' }}>
                    <b>{x.choice}.</b> {x.reflection}{' '}
                    <span className="ui muted">({COMPANION_INDEX[ACTS.flatMap((a) => a.decisions).find((d) => d.id === x.decision)!.companion]?.ref})</span>
                  </p>
                ))}
            </div>
          ))}
        </section>

        <section className="p-sec no-print-break">
          <h2>
            <span className="n">XI</span> Civilizations compared
          </h2>
          {hist.length <= 1 ? (
            <p className="ui muted">Play again with different founding choices and the civilizations will be compared here.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>City</th>
                    <th>Rulers</th>
                    <th>Schools</th>
                    <th>Records</th>
                    <th>Sovereign</th>
                    <th>Court</th>
                    <th>Remedy</th>
                    <th>Behind the Edict</th>
                    <th>Final judgment</th>
                    <th>Support</th>
                  </tr>
                </thead>
                <tbody>
                  {hist.map((h) => (
                    <tr key={h.id}>
                      <td>
                        <b>{h.name}</b>
                        <div className="muted">{h.date}</div>
                      </td>
                      <td>{optionLabel('rule', h.choices.rule)}</td>
                      <td>{optionLabel('academy', h.choices.academy)}</td>
                      <td>{optionLabel('records', h.choices.records)}</td>
                      <td>{optionLabel('sovereign', h.choices.sovereign)}</td>
                      <td>{optionLabel('court', h.choices.court)}</td>
                      <td>{optionLabel('remedy', h.choices.remedy)}</td>
                      <td>{h.realityLabel}</td>
                      <td>{h.finalJudgment}</td>
                      <td>{Math.round(h.support / 10)}/10</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                className="linkish no-print"
                style={{ marginTop: 10 }}
                onClick={() => {
                  clearHistory()
                  setHist([])
                }}
              >
                Clear comparison history
              </button>
            </div>
          )}
        </section>

        <section className="final-question">
          <div className="rule-orn">✦</div>
          <p className="fq">You have decided who judges the judge. But how do we cultivate the judgment of those who judge?</p>
          <p style={{ maxWidth: 640, margin: '20px auto', color: 'var(--ink-soft)' }}>
            A political institution has to be judged by the decisions it produces, and also by the conditions it creates for judging it later. Founding a government also means founding part of the mind that will one day evaluate it.
          </p>
        </section>

        <div className="toolbar no-print">
          <button className="btn primary" onClick={() => window.print()}>
            Print this portrait
          </button>
          <button className="btn" onClick={onReplay}>
            Found another civilization
          </button>
          <button className="btn" onClick={onTitle}>
            Return to title
          </button>
        </div>
      </div>
    </main>
  )
}

function Diagram({ s }: { s: GameState }) {
  const { nodes, edges, traces } = useMemo(() => causalDiagram(s), [s])
  const [sel, setSel] = useState<string | null>(null)
  const W = 1000
  const colX = [20, 380, 700]
  const colW = [280, 250, 280]
  const byCol = [0, 1, 2].map((c) => nodes.filter((n) => n.col === c))
  const rowH = 52
  const H = Math.max(...byCol.map((c) => c.length)) * rowH + 40
  const pos: Record<string, { x: number; y: number; w: number }> = {}
  byCol.forEach((col, c) => {
    const off = (H - col.length * rowH) / 2
    col.forEach((n, k) => {
      pos[n.id] = { x: colX[c], y: off + k * rowH + 6, w: colW[c] }
    })
  })
  const activeTraces = new Set<number>()
  if (sel) edges.forEach((e) => (e.from === sel || e.to === sel) && activeTraces.add(e.trace))
  const activeNodes = new Set<string>()
  edges.forEach((e) => {
    if (activeTraces.has(e.trace)) {
      activeNodes.add(e.from)
      activeNodes.add(e.to)
    }
  })
  const selTraces = [...activeTraces].map((i) => traces[i])
  return (
    <div className="diagram-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Causal diagram from founding decisions to the citizen's experience">
        {['Founding decision', 'Mechanism', 'What the citizen met'].map((t, c) => (
          <text key={t} x={colX[c]} y={16} fontFamily="IBM Plex Sans" fontSize={10} letterSpacing={2} fill="#5b574c">
            {t.toUpperCase()}
          </text>
        ))}
        {edges.map((e, k) => {
          const a = pos[e.from]
          const b = pos[e.to]
          if (!a || !b) return null
          const x1 = a.x + a.w
          const y1 = a.y + 20
          const x2 = b.x
          const y2 = b.y + 20
          const on = activeTraces.has(e.trace)
          return <path key={k} d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`} fill="none" stroke={on ? '#a35f4b' : '#a78b55'} strokeWidth={on ? 2.2 : 1} opacity={sel ? (on ? 1 : 0.15) : 0.5} />
        })}
        {nodes.map((n) => {
          const p = pos[n.id]
          const on = !sel || activeNodes.has(n.id)
          return (
            <g
              key={n.id}
              className="dnode"
              role="button"
              tabIndex={0}
              aria-pressed={sel === n.id}
              aria-label={`${n.label}${n.detail ? ': ' + n.detail : ''}`}
              onClick={() => setSel(sel === n.id ? null : n.id)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault()
                  setSel(sel === n.id ? null : n.id)
                }
              }}
              opacity={on ? 1 : 0.3}
            >
              <rect x={p.x} y={p.y} width={p.w} height={40} fill={sel === n.id ? '#183b32' : n.col === 1 ? '#efe6d2' : '#fbf8f1'} stroke={sel === n.id ? '#183b32' : '#242824'} strokeWidth={0.8} />
              <text x={p.x + 10} y={p.y + (n.detail ? 17 : 24)} fontFamily="EB Garamond, serif" fontSize={15} fill={sel === n.id ? '#f5f0e6' : '#242824'}>
                {n.label.length > 36 ? n.label.slice(0, 35) + '…' : n.label}
              </text>
              {n.detail && (
                <text x={p.x + 10} y={p.y + 32} fontFamily="IBM Plex Sans, sans-serif" fontSize={10} fill={sel === n.id ? '#c9b386' : '#5b574c'}>
                  {n.detail.length > 44 ? n.detail.slice(0, 43) + '…' : n.detail}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className="diagram-note" aria-live="polite">
        {!sel && <p className="ui muted">Select a node.</p>}
        {selTraces.map((t, k) => (
          <p key={k} style={{ margin: '0 0 8px' }}>
            <span style={{ color: 'var(--forest)' }}>{t.founding}</span> <span className="muted">→</span> {t.citizen}
          </p>
        ))}
      </div>
    </div>
  )
}
