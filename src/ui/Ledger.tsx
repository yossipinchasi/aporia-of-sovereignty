import { useState } from 'react'
import { groupViews } from '../sim/beliefs'
import type { GameState } from '../sim/types'

/**
 * The Founder's Ledger: the privileged view of both layers.
 * It exists only in the founder phase, and the citizen never sees it.
 */
export function Ledger({ s }: { s: GameState }) {
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 980)
  const a = s.actual
  const p = s.perceived
  const rows: { n: string; a: number; p?: number; hint: string }[] = [
    { n: 'Security', a: a.security, p: p.security, hint: 'Real protection vs. how safe people feel' },
    { n: 'Prosperity', a: a.prosperity, p: p.prosperity, hint: 'Real abundance vs. how well-off people feel' },
    { n: 'Fair distribution', a: a.equity, p: p.fairness, hint: 'Actual distribution vs. perceived fairness' },
    { n: 'Misuse of power', a: a.corruption, p: p.awareness, hint: 'Actual misuse vs. public awareness of it' },
    { n: 'Concentration of power', a: a.concentration, hint: 'How much authority sits in one place' },
    { n: 'State capacity', a: a.capacity, hint: 'Ability to act effectively' },
    { n: 'Preserved record', a: a.records, hint: 'Completeness of what is kept' },
    { n: 'Trust in government', a: p.trust, hint: 'Average across groups (a belief)' },
  ]
  const c = s.culture
  const culture = [
    { n: 'Independent inquiry', v: c.inquiry },
    { n: 'Civic cohesion', v: c.cohesion },
    { n: 'Participation', v: c.participation },
    { n: 'Confidence in public information', v: p.infoConfidence },
  ]
  return (
    <section className="ledger" aria-label="The Founder's Ledger">
      <div className="ledger-head">
        <h3>The Founder’s Ledger</h3>
        <div className="legend" aria-hidden>
          <span>
            <span className="sw" style={{ background: 'var(--ivory)' }} />
            What is actually so
          </span>
          <span>
            <span className="sw" style={{ background: 'var(--gold)' }} />
            What citizens believe
          </span>
        </div>
        <button className="toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Fold' : 'Unfold'}
        </button>
      </div>
      {open && (
        <>
          <div className="ledger-grid">
            {rows.map((r) => (
              <div className="lrow" key={r.n} title={r.hint}>
                <div className="ln">
                  <span>{r.n}</span>
                  <span>
                    {Math.round(r.a)}
                    {r.p !== undefined && <span style={{ color: 'var(--gold)' }}> / {Math.round(r.p)}</span>}
                  </span>
                </div>
                <div className="bar" role="img" aria-label={`${r.n}: actual ${Math.round(r.a)}${r.p !== undefined ? `, perceived ${Math.round(r.p)}` : ''}`}>
                  <div className="a" style={{ width: `${r.a}%`, bottom: r.p === undefined ? 0 : undefined }} />
                  {r.p !== undefined && <div className="p" style={{ width: `${r.p}%` }} />}
                </div>
              </div>
            ))}
          </div>
          <div className="groups">
            {culture.map((r) => (
              <div className="lrow" key={r.n}>
                <div className="ln">
                  <span>{r.n}</span>
                  <span>{Math.round(r.v)}</span>
                </div>
                <div className="bar">
                  <div className="a" style={{ width: `${r.v}%`, bottom: 0, background: 'var(--gold-soft)' }} />
                </div>
              </div>
            ))}
          </div>
          <GroupStrip s={s} />
        </>
      )}
    </section>
  )
}

function GroupStrip({ s }: { s: GameState }) {
  const views = groupViews(s)
  return (
    <div className="groups" aria-label="Citizen groups">
      {s.groups.map((g, k) => (
        <div className="lrow" key={g.id} title={`Frame: ${views[k].frame}. Practical access to information: ${Math.round(views[k].access * 100)}%.`}>
          <div className="ln">
            <span>{g.name}</span>
            <span style={{ opacity: 0.75 }}>
              trust {Math.round(g.trust)} · {views[k].frame}
            </span>
          </div>
          <div className="bar">
            <div className="a" style={{ width: `${g.trust}%`, bottom: 0, background: 'rgba(245,240,230,0.7)' }} />
          </div>
        </div>
      ))}
      <p className="ui" style={{ gridColumn: '1 / -1', margin: '6px 0 0', opacity: 0.65, fontSize: 11 }}>
        These figures are the bookkeeping of a thought experiment, not measurements. The ledger never scores legitimacy.
      </p>
    </div>
  )
}
