import { useEffect, useRef, useState } from 'react'
import { ACTS, findOption } from '../content/acts'
import { EVENTS } from '../content/events'
import {
  INQUIRIES_PER_DECISION,
  PILLARS,
  WINTER_PAYOFF,
  WINTER_ROUNDS,
  allocate,
  allocationDelta,
  budgetFor,
  choose,
  currentAct,
  currentDecision,
  endInterlude,
  inquire,
  proceed,
  winterMove,
} from '../sim/engine'
import type { Actual, Allocation, GameState, Perceived, Pillar } from '../sim/types'
import { CityMap } from './CityMap'
import { Ledger } from './Ledger'

type Set = (f: (s: GameState) => GameState) => void

export function FounderView({ s, set, openCompanion }: { s: GameState; set: Set; openCompanion: (id: string) => void }) {
  const [sel, setSel] = useState<string | null>(null)
  const d = currentDecision(s)
  const focus = s.founder.stage === 'counsel' || s.founder.stage === 'consequence' ? d?.focus : null
  return (
    <div className="workspace">
      <div className="mapcol">
        <div className="mapwrap">
          <CityMap state={s} focus={focus} selected={sel} onSelect={(id) => setSel(id === sel ? null : id)} />
          {sel && <FounderTip s={s} id={sel} close={() => setSel(null)} />}
        </div>
        <Ledger s={s} />
      </div>
      <aside className="deskcol" aria-label="The Council Desk">
        <Desk s={s} set={set} openCompanion={openCompanion} />
      </aside>
    </div>
  )
}

/* ---------- map tooltips (founder's privileged view) ---------- */

function FounderTip({ s, id, close }: { s: GameState; id: string; close: () => void }) {
  const i = s.inst
  const a = s.actual
  const info: Record<string, [string, string]> = {
    hall: [
      'Seat of Government',
      i.sovereign
        ? `Authority: ${i.sovereign === 'protector' ? 'a Lord Protector' : i.sovereign === 'council' ? 'a High Council' : 'a League Diet'}. Concentration of power: ${Math.round(a.concentration)}. State capacity: ${Math.round(a.capacity)}.`
        : i.rule
          ? `Governed by ${{ guardians: 'Examined Guardians', elders: 'the Elders', assembly: 'the Assembly', mixed: 'elected Magistrates' }[i.rule]}. Concentration of power: ${Math.round(a.concentration)}.`
          : 'No settled authority yet. Disputes are decided by whoever shouts loudest.',
    ],
    academy: ['The Academy', i.academy ? `Curriculum: ${{ civic: 'a common civic curriculum', open: 'open schools of inquiry', disputation: 'civic core with disputation' }[i.academy]}. Quality of instruction: ${Math.round(a.education)}. Independent inquiry: ${Math.round(s.culture.inquiry)}; cohesion: ${Math.round(s.culture.cohesion)}.` : 'A hall has been granted. What will be taught is not yet decided.'],
    granary: ['The Granary', `Real prosperity: ${Math.round(a.prosperity)}. Citizens believe: ${Math.round(s.perceived.prosperity)}.${i.granary === 'managed' ? ' Its ledgers include purchases the public was never told about.' : ''}`],
    market: ['The Market', `Distribution of resources: ${Math.round(a.equity)} (perceived fairness ${Math.round(s.perceived.fairness)}). Economic dependence: ${Math.round(s.culture.dependence)}.`],
    harbour: ['The Harbour', i.charter ? `Charter: ${{ people: 'fixed tolls and guild rights', houses: 'held by the Great Houses', balance: 'divided between Houses, city, and guild' }[i.charter]}.` : 'A beach, a jetty and a ferry. The Houses already have their eye on it.'],
    archive: ['House of Records', `Records: ${{ open: 'independent and open to all', state: 'kept by the state, opened on petition', sealed: 'sealed for fifty years', broadsheets: '—' }[i.records ?? 'open']}. Completeness of the record: ${Math.round(a.records)}.`],
    press: ['The Press', i.records === 'broadsheets' ? 'Six presses, many voices, no archive.' : 'The City Gazette: the official account of events.'],
    watch: ['The Watch', `Real security: ${Math.round(a.security)} (felt: ${Math.round(s.perceived.security)}). Real threat: ${Math.round(a.threat)}. Misuse of entrusted power: ${Math.round(a.corruption)}; public awareness of it: ${Math.round(s.perceived.awareness)}.`],
    tribunal: ['The Court', i.court === 'independent' ? 'Judges with life tenure who may rule against the government.' : 'A court whose judges are appointed by, and answer to, the government.'],
    assembly: ['The Assembly Square', `Participation: ${Math.round(s.culture.participation)}.`],
  }
  const [t, body] = info[id] ?? [id, '']
  return (
    <div className="map-tip" role="dialog" aria-label={t}>
      <button className="close" onClick={close} aria-label="Close">
        ×
      </button>
      <div className="smallcaps muted">Founder’s view</div>
      <h4>{t}</h4>
      <p className="ui" style={{ margin: 0 }}>
        {body}
      </p>
    </div>
  )
}

/* ---------- the desk ---------- */

function Desk({ s, set, openCompanion }: { s: GameState; set: Set; openCompanion: (id: string) => void }) {
  const act = currentAct(s)
  const before = useRef<{ a: Actual; p: Perceived } | null>(null)
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    top.current?.closest('.deskcol')?.scrollTo({ top: 0, behavior: 'smooth' })
    top.current?.querySelector<HTMLElement>('h2, .question')?.focus?.()
  }, [s.founder.act, s.founder.step, s.founder.stage])

  const doChoose = (opt: string) => {
    before.current = { a: s.actual, p: s.perceived }
    set((x) => choose(x, opt))
  }

  const f = s.founder
  const d = currentDecision(s)
  return (
    <div className="desk" ref={top}>
      <header className="act-head">
        <div className="smallcaps num">
          Act {act.numeral} · Year {s.year}
        </div>
        <h2 tabIndex={-1}>{act.title}</h2>
        <div className="epi">
          {act.epigraph}
          <span className="epi-src"> — {act.epiSource}</span>
        </div>
      </header>

      {f.stage === 'counsel' && d && d.kind === 'dilemma' && <Winter s={s} set={set} openCompanion={openCompanion} />}
      {f.stage === 'counsel' && d && d.kind !== 'dilemma' && <Counsel s={s} set={set} onChoose={doChoose} openCompanion={openCompanion} />}
      {f.stage === 'consequence' && <Consequence s={s} set={set} before={before.current} openCompanion={openCompanion} />}
      {f.stage === 'allocate' && <Treasury s={s} set={set} />}
      {f.stage === 'interlude' && <Interlude s={s} set={set} />}
    </div>
  )
}

function Counsel({ s, set, onChoose, openCompanion }: { s: GameState; set: Set; onChoose: (o: string) => void; openCompanion: (id: string) => void }) {
  const d = currentDecision(s)!
  const f = s.founder
  const left = INQUIRIES_PER_DECISION - f.inquiries.length
  const intro = f.step === 0 ? currentAct(s).intro(s) : null
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('.drawer')) return
      const n = Number(e.key)
      if (n >= 1 && n <= d.options.length) onChoose(d.options[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [d, onChoose])
  return (
    <div>
      {intro && <p className="situation italic muted">{intro}</p>}
      <div className="smallcaps muted" style={{ marginTop: 14 }}>
        {d.title}
      </div>
      <div className="question" tabIndex={-1}>
        {d.question}
      </div>
      <p className="situation">{d.situation(s)}</p>

      <div className="section-label smallcaps">Counsel</div>
      <div className="counsel">
        {d.counsel.map((c) => (
          <div className="c" key={c.who}>
            <div>
              <span className="who">{c.who}</span> <span className="role">· {typeof c.role === 'function' ? c.role(s) : c.role}</span>
            </div>
            <div className="q">{c.text(s)}</div>
          </div>
        ))}
      </div>

      {d.inquiries.length > 0 && (
        <>
          <div className="section-label smallcaps">
            Inquiries · {left} of {INQUIRIES_PER_DECISION} remaining
          </div>
          <div className="inquiries">
            {d.inquiries.map((q) => {
              const done = f.inquiries.includes(q.id)
              return (
                <button key={q.id} className={`inq ${done ? 'done' : ''}`} disabled={done || left <= 0} onClick={() => set((x) => inquire(x, q.id))} aria-label={done ? `${q.label} (done)` : q.label}>
                  <span className="smallcaps" style={{ color: 'var(--gold)' }}>
                    {done ? 'Found' : 'Inquire'}
                  </span>
                  <span>{q.label}</span>
                  {done && <span className="found">{q.reveal(s)}</span>}
                </button>
              )
            })}
          </div>
        </>
      )}

      <div className="section-label smallcaps">Your decision</div>
      <div className="options">
        {d.options.map((o, k) => {
          const ok = !o.available || o.available(s)
          return (
            <button key={o.id} className="opt" disabled={!ok} onClick={() => onChoose(o.id)}>
              <span className="key" aria-hidden>
                {k + 1}
              </span>
              <div className="ol">{o.label}</div>
              <div className="os">{o.summary}</div>
              <div className="tr">
                <b className="p">Protects</b>
                <span>{o.protects}</span>
                <b className="r">Risks</b>
                <span>{o.risks}</span>
              </div>
              {!ok && o.unavailable && <div className="closed-note">{o.unavailable}</div>}
            </button>
          )
        })}
      </div>
      <button className="linkish companion-link" onClick={() => openCompanion(d.companion)}>
        Read the philosophical companion for this dilemma
      </button>
    </div>
  )
}

const LABELS: Partial<Record<keyof Actual | keyof Perceived, string>> = {
  security: 'Security',
  prosperity: 'Prosperity',
  equity: 'Fair distribution',
  stability: 'Stability',
  concentration: 'Concentration of power',
  corruption: 'Misuse of power',
  records: 'Preserved record',
  capacity: 'State capacity',
  trust: 'Public trust',
  awareness: 'Awareness of misuse',
}

function Consequence({ s, set, before, openCompanion }: { s: GameState; set: Set; before: { a: Actual; p: Perceived } | null; openCompanion: (id: string) => void }) {
  const d = currentDecision(s)!
  const last = [...s.log].reverse().find((l) => l.kind === 'decision')
  const opt = d.kind === 'dilemma' ? null : findOption(d.id, s.founder.lastOption ?? '')
  const deltas: { k: string; layer: 'Actual' | 'Believed'; v: number }[] = []
  if (before) {
    for (const k of ['security', 'prosperity', 'equity', 'stability', 'concentration', 'corruption', 'records', 'capacity'] as (keyof Actual)[]) {
      const v = s.actual[k] - before.a[k]
      if (Math.abs(v) >= 1) deltas.push({ k: LABELS[k]!, layer: 'Actual', v })
    }
    for (const k of ['security', 'trust', 'awareness'] as (keyof Perceived)[]) {
      const v = s.perceived[k] - before.p[k]
      if (Math.abs(v) >= 1) deltas.push({ k: LABELS[k]!, layer: 'Believed', v })
    }
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON' && !document.querySelector('.drawer')) set(proceed)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [set])
  return (
    <div aria-live="polite">
      <div className="smallcaps muted">{last?.title}</div>
      <p className="consequence" style={{ marginTop: 10 }}>
        {last?.text}
      </p>
      {opt && (
        <div className="public-reading">
          <div className="smallcaps" style={{ fontStyle: 'normal', color: 'var(--terracotta)', marginBottom: 4 }}>
            In the streets, they say
          </div>
          {opt.publicReading(s)}
        </div>
      )}
      {deltas.length > 0 && (
        <>
          <div className="section-label smallcaps">In the Founder’s Ledger</div>
          <div className="deltas">
            {deltas.map((x) => (
              <div className="d" key={x.layer + x.k}>
                <span>
                  {x.k} <span className="muted">({x.layer.toLowerCase()})</span>
                </span>
                <span className={x.v > 0 ? 'up' : 'down'}>
                  {x.v > 0 ? '+' : '−'}
                  {Math.abs(Math.round(x.v))}
                </span>
              </div>
            ))}
          </div>
          <p className="ui muted" style={{ marginTop: 10 }}>
            Some effects only appear a generation later.
          </p>
        </>
      )}
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 22, flexWrap: 'wrap' }}>
        <button className="btn primary" onClick={() => set(proceed)}>
          Continue
        </button>
        <button className="linkish" onClick={() => openCompanion(d.companion)}>
          Companion
        </button>
      </div>
    </div>
  )
}

/* ---------- the long winter (Hobbesian dilemma) ---------- */

function Winter({ s, set, openCompanion }: { s: GameState; set: Set; openCompanion: (id: string) => void }) {
  const d = currentDecision(s)!
  const k = WINTER_PAYOFF.keepBonus
  const o = WINTER_PAYOFF.perOtherSharer
  const raidText = (r: string) =>
    r === 'repelled' ? 'Raid repelled' : r === 'everywhere' ? 'Raiders strike everywhere' : `Raiders strike the ${r === 'highlands' ? 'Highlands' : r === 'river' ? 'River Ward' : 'Harbour'}`
  const total = s.winter.reduce((t, w) => t + w.payoff.highlands, 0)
  return (
    <div>
      <p className="situation italic muted">{currentAct(s).intro(s)}</p>
      <div className="smallcaps muted" style={{ marginTop: 14 }}>
        {d.title}
      </div>
      <div className="question" tabIndex={-1}>
        {d.question}
      </div>
      <p className="situation">{d.situation(s)}</p>
      <table className="payoff" aria-label="What a district keeps each month">
        <thead>
          <tr>
            <th>What your district ends the month with</th>
            <th>Others both share</th>
            <th>One shares</th>
            <th>Neither shares</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>You share</th>
            <td>{2 * o}</td>
            <td>{o}</td>
            <td>0</td>
          </tr>
          <tr>
            <th>You keep</th>
            <td>{k + 2 * o}</td>
            <td>{k + o}</td>
            <td>{k}</td>
          </tr>
        </tbody>
      </table>
      <p className="ui muted">Keeping always leaves your own district better off this month. If all three share, every district gets {2 * o}. If all three keep, every district gets {k}, and the raiders find the gaps.</p>
      <div className="counsel" style={{ margin: '14px 0' }}>
        {d.counsel.map((c) => (
          <div className="c" key={c.who}>
            <div>
              <span className="who">{c.who}</span> <span className="role">· {typeof c.role === 'function' ? c.role(s) : c.role}</span>
            </div>
            <div className="q">{c.text(s)}</div>
          </div>
        ))}
      </div>
      {s.winter.length > 0 && (
        <div className="months" aria-live="polite">
          {s.winter.map((w, i) => (
            <div className="month" key={i}>
              <span className="smallcaps">Month {i + 1}</span>
              <span>
                Highlands <span className={`tag ${w.highlands}`}>{w.highlands}</span>
              </span>
              <span>
                River <span className={`tag ${w.river}`}>{w.river}</span>
              </span>
              <span>
                Harbour <span className={`tag ${w.harbour}`}>{w.harbour}</span>
              </span>
              <span className="rd">{raidText(w.raid)}</span>
            </div>
          ))}
          <div className="ui muted">Highlands grain this winter: {total}</div>
        </div>
      )}
      <div className="section-label smallcaps">
        Month {s.winter.length + 1} of {WINTER_ROUNDS}
      </div>
      <div className="winter-grid">
        <div className="district you">
          <div className="dn">The Highlands</div>
          <div className="ui muted">You decide</div>
        </div>
        <div className="district">
          <div className="dn">River Ward</div>
          <div className="ui muted">Decides for itself</div>
        </div>
        <div className="district">
          <div className="dn">The Harbour</div>
          <div className="ui muted">Decides for itself</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn primary" onClick={() => set((x) => winterMove(x, 'share'))}>
          Share grain & watchmen
        </button>
        <button className="btn" onClick={() => set((x) => winterMove(x, 'keep'))}>
          Keep them in the Highlands
        </button>
      </div>
      <button className="linkish companion-link" onClick={() => openCompanion(d.companion)}>
        Read the philosophical companion for this dilemma
      </button>
    </div>
  )
}

/* ---------- treasury ---------- */

const PILLAR_INFO: Record<Pillar, [string, string]> = {
  watch: ['The Watch', 'Security and the capacity to act. Also concentrates power.'],
  academy: ['The Academy', 'Quality of education, and more of whatever the curriculum cultivates.'],
  market: ['The Market', 'Prosperity. Under a House charter, it also widens inequality.'],
  archive: ['House of Records', 'Completeness of the record. A record that is not funded decays.'],
}

function Treasury({ s, set }: { s: GameState; set: Set }) {
  const budget = budgetFor(s)
  const [a, setA] = useState<Allocation>({ watch: 0, academy: 0, market: 0, archive: 0 })
  const used = PILLARS.reduce((t, p) => t + a[p], 0)
  const left = budget - used
  const preview = allocationDelta(s, a)
  const bump = (p: Pillar, v: number) => setA((x) => ({ ...x, [p]: Math.max(0, x[p] + v) }))
  return (
    <div>
      <div className="smallcaps muted">The close of the act</div>
      <div className="question" tabIndex={-1}>
        A generation is about to pass. Where will the treasury go?
      </div>
      <p className="situation">
        Revenue for the coming years: <b>{budget}</b> measures, depending on the city’s prosperity. Any institution left unfunded will decline over the next generation.
      </p>
      <div className="purse" aria-live="polite">
        {left > 0 ? `${left} measure${left === 1 ? '' : 's'} left to assign` : left === 0 ? 'All measures assigned' : 'Over budget'}
      </div>
      <div className="alloc">
        {PILLARS.map((p) => (
          <div className="alloc-row" key={p}>
            <div>
              <div className="nm">{PILLAR_INFO[p][0]}</div>
              <div className="ds">{PILLAR_INFO[p][1]}</div>
              {a[p] === 0 && <div className="ds down">Unfunded: will decline.</div>}
            </div>
            <div className="stepper">
              <button onClick={() => bump(p, -1)} disabled={a[p] === 0} aria-label={`Less for ${PILLAR_INFO[p][0]}`}>
                −
              </button>
              <div className="coins" aria-label={`${a[p]} measures`}>
                {Array.from({ length: Math.max(a[p], 1) }, (_, k) => (
                  <span key={k} className={`coin ${a[p] === 0 ? 'empty' : ''}`} />
                ))}
              </div>
              <button onClick={() => bump(p, 1)} disabled={left <= 0} aria-label={`More for ${PILLAR_INFO[p][0]}`}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>
      {used > 0 && (
        <div className="deltas" style={{ marginTop: 14 }}>
          {Object.entries(preview.actual ?? {})
            .filter(([, v]) => Math.abs(v as number) >= 1)
            .map(([k, v]) => (
              <div className="d" key={k}>
                <span>{LABELS[k as keyof Actual] ?? k}</span>
                <span className={(v as number) > 0 === (k !== 'threat' && k !== 'concentration') ? 'up' : 'down'}>
                  {(v as number) > 0 ? '+' : '−'}
                  {Math.abs(Math.round(v as number))}
                </span>
              </div>
            ))}
        </div>
      )}
      <button className="btn primary" style={{ marginTop: 20 }} disabled={left !== 0} onClick={() => set((x) => allocate(x, a))}>
        Let the years pass
      </button>
    </div>
  )
}

/* ---------- interlude ---------- */

function Interlude({ s, set }: { s: GameState; set: Set }) {
  const prevYear = ACTS[s.founder.act].year
  const fired = s.founder.interlude
  const last = s.founder.act === ACTS.length - 1
  return (
    <div aria-live="polite">
      <div className="smallcaps muted">Time passes</div>
      <div className="years">
        {s.year - prevYear} years
      </div>
      <p className="situation italic">
        {last ? 'Your generation is growing old. What you built will outlast you.' : 'A generation grows up inside the institutions you made, and for them these are simply how things are.'}
      </p>
      {fired.map((id) => {
        const ev = EVENTS.find((e) => e.id === id)!
        const entry = [...s.log].reverse().find((l) => l.id === id)
        return (
          <div className="event" key={id}>
            <h4>{ev.title}</h4>
            <p style={{ margin: 0 }}>{entry?.text}</p>
          </div>
        )
      })}
      <button className="btn primary" style={{ marginTop: 22 }} onClick={() => set(endInterlude)}>
        {last ? 'Close the founder’s era' : `Begin Act ${ACTS[s.founder.act + 1].numeral}`}
      </button>
    </div>
  )
}
