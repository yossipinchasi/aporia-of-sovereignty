/**
 * In-game interface panels. Game conventions: the world fills the screen;
 * panels are parchment and ink, appear only when needed, and close with Esc.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { DECISION_INDEX } from '../content/acts'
import { allocate, allocationDelta, budgetFor, currentAct, currentDecision, PILLARS, WINTER_PAYOFF, WINTER_ROUNDS } from '../sim/engine'
import { JUDGMENT_LABEL, citizenView, decide, edictText, rateEvidence, recordJudgment, enterCitizen } from '../sim/citizen'
import type { Allocation, GameState, JudgmentId, Move, Pillar } from '../sim/types'
import { Ledger } from '../ui/Ledger'
import { sound } from './audio'

type Set = (f: (s: GameState) => GameState) => void

/* ---------- small pieces ---------- */

export function Key({ k }: { k: string }) {
  return <kbd className="g-key">{k}</kbd>
}

function useEscape(fn: (() => void) | undefined) {
  useEffect(() => {
    if (!fn) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        fn()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [fn])
}

function useAutoFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return ref
}

/* ---------- dialogue ---------- */

export interface Line {
  who: string
  role?: string
  text: string
  kind?: 'speech' | 'narration' | 'finding' | 'street' | 'closed'
}

export function Dialogue({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(0)
  const line = lines[i]
  const full = line?.text ?? ''
  const done = shown >= full.length
  useEffect(() => {
    setShown(0)
    if (!line) return
    let n = 0
    const reduced = document.documentElement.classList.contains('reduced')
    if (reduced) {
      setShown(full.length)
      return
    }
    const t = window.setInterval(() => {
      n += 3
      setShown(Math.min(full.length, n))
      if (n >= full.length) window.clearInterval(t)
    }, 16)
    return () => window.clearInterval(t)
  }, [i, full, line])
  const next = () => {
    if (!done) return setShown(full.length)
    if (i < lines.length - 1) setI(i + 1)
    else onDone()
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        next()
      }
      if (e.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  if (!line) return null
  return (
    <div className={`g-dialogue k-${line.kind ?? 'speech'}`} role="dialog" aria-live="polite" aria-label={line.who} onClick={next}>
      <div className="g-plate">
        <span className="nm">{line.who}</span>
        {line.role && <span className="rl">{line.role}</span>}
      </div>
      <p className="g-line">
        {full.slice(0, shown)}
        <span className="g-rest" aria-hidden>
          {full.slice(shown)}
        </span>
      </p>
      <div className="g-next">
        {i + 1}/{lines.length} · <Key k="E" /> {i < lines.length - 1 ? 'continue' : 'close'}
      </div>
    </div>
  )
}

/* ---------- the decree ---------- */

export function Decree({ s, set, onClose, onCompanion }: { s: GameState; set: Set; onClose: () => void; onCompanion: (id: string) => void }) {
  const d = currentDecision(s)!
  const [pick, setPick] = useState<string | null>(null)
  useEscape(onClose)
  const first = useAutoFocus<HTMLButtonElement>()
  const act = currentAct(s)
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label={`Decree: ${d.title}`}>
      <div className="g-scroll decree">
        <div className="g-eyebrow">
          Act {act.numeral} · {act.thinker} · Year {s.year}
        </div>
        <h2>{d.title}</h2>
        <p className="g-q">{d.question}</p>
        <p className="g-sit">{d.situation(s)}</p>
        <div className="g-seals" role="radiogroup" aria-label="Your decree">
          {d.options.map((o, k) => {
            const ok = !o.available || o.available(s)
            return (
              <button
                key={o.id}
                ref={k === 0 ? first : undefined}
                role="radio"
                aria-checked={pick === o.id}
                disabled={!ok}
                className={`g-seal ${pick === o.id ? 'on' : ''}`}
                onClick={() => setPick(o.id)}
                onDoubleClick={() => ok && setPick(o.id)}
              >
                <span className="num">{k + 1}</span>
                <span className="lb">{o.label}</span>
                <span className="sm">{ok ? o.summary : o.unavailable}</span>
                <span className="pr">
                  <b>Protects</b> {o.protects}
                </span>
                <span className="rk">
                  <b>Risks</b> {o.risks}
                </span>
              </button>
            )
          })}
        </div>
        <div className="g-actions">
          <button
            className="g-btn seal"
            disabled={!pick}
            onClick={() => {
              sound.bell(1)
              set((x) => {
                // imported lazily to avoid a cycle
                return chooseLazy(x, pick!)
              })
              onClose()
            }}
          >
            Seal the decree
          </button>
          <button className="g-btn ghost" onClick={() => onCompanion(d.companion)}>
            What would {act.thinker} say? <Key k="C" />
          </button>
          <button className="g-btn ghost" onClick={onClose}>
            Not yet <Key k="Esc" />
          </button>
        </div>
      </div>
    </div>
  )
}

import { choose } from '../sim/engine'
const chooseLazy = (s: GameState, id: string) => choose(s, id)

/* ---------- the long winter ---------- */

export function WinterPanel({ s, set, onClose }: { s: GameState; set: Set; onClose: () => void }) {
  const rounds = s.winter
  const finished = rounds.length >= WINTER_ROUNDS
  const last = rounds[rounds.length - 1]
  const [pending, setPending] = useState(false)
  const first = useAutoFocus<HTMLButtonElement>()
  const month = ['First', 'Second', 'Third'][Math.min(rounds.length, 2)]
  const play = (m: Move) => {
    setPending(true)
    sound.thud()
    window.setTimeout(() => {
      set((x) => winterLazy(x, m))
      setPending(false)
    }, 650)
  }
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))
  const districts: { id: 'highlands' | 'river' | 'harbour'; name: string }[] = [
    { id: 'highlands', name: 'Highlands (you)' },
    { id: 'river', name: 'River Ward' },
    { id: 'harbour', name: 'Harbour' },
  ]
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="The Long Winter">
      <div className="g-scroll winter">
        <div className="g-eyebrow">Act III · Hobbes · The Long Winter</div>
        <h2>{finished ? 'The winter is over' : `${month} month of the winter`}</h2>
        {!finished && (
          <p className="g-sit">
            You speak for the Highlands. The River Ward and the Harbour are deciding at the same moment, without knowing what you will do. Shared grain and watchmen guard every road. Kept grain feeds only your own.
          </p>
        )}
        <div className="g-winter-board" aria-live="polite">
          {districts.map((d) => (
            <div className="g-district" key={d.id}>
              <div className="nm">{d.name}</div>
              <div className="months">
                {[0, 1, 2].map((k) => {
                  const r = rounds[k]
                  const m = r?.[d.id]
                  return (
                    <div key={k} className={`m ${m ?? 'blank'} ${r && (r.raid === d.id || r.raid === 'everywhere') ? 'raided' : ''}`} title={r ? `${m}; ${r.raid === d.id || r.raid === 'everywhere' ? 'raided' : 'safe'}` : 'not yet'}>
                      {m === 'share' ? 'Shared' : m === 'keep' ? 'Kept' : '·'}
                      {r && <span className="pay">+{fmt(r.payoff[d.id])}</span>}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        {last && (
          <p className="g-result">
            {last.raid === 'repelled'
              ? 'All three districts shared. The raiders found every road watched and turned back.'
              : last.raid === 'everywhere'
                ? 'No district shared. The raiders burned farms in all three.'
                : `The raiders struck the ${last.raid === 'highlands' ? 'Highlands' : last.raid === 'river' ? 'River Ward' : 'Harbour'}, where the line was thinnest.`}
          </p>
        )}
        <details className="g-rules">
          <summary>How the month is scored</summary>
          Keeping always adds {WINTER_PAYOFF.keepBonus} to your own district. Each <i>other</i> district that shares adds {WINTER_PAYOFF.perOtherSharer}. If all three share, each district ends with 3. If all keep, each ends with 2. Keeping is always better for you, whatever the others do, and that is the trap.
        </details>
        <div className="g-actions">
          {!finished ? (
            <>
              <button ref={first} className="g-btn seal" disabled={pending} onClick={() => play('share')}>
                Load the carts: share <Key k="1" />
              </button>
              <button className="g-btn" disabled={pending} onClick={() => play('keep')}>
                Bar the doors: keep <Key k="2" />
              </button>
            </>
          ) : (
            <button ref={first} className="g-btn seal" onClick={onClose}>
              Continue
            </button>
          )}
        </div>
      </div>
      <WinterKeys onShare={() => !finished && !pending && play('share')} onKeep={() => !finished && !pending && play('keep')} />
    </div>
  )
}

function WinterKeys({ onShare, onKeep }: { onShare: () => void; onKeep: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === '1') onShare()
      if (e.key === '2') onKeep()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  return null
}

import { winterMove } from '../sim/engine'
const winterLazy = (s: GameState, m: Move) => winterMove(s, m)

/* ---------- governance (founder only) ---------- */

const PILLAR_INFO: Record<Pillar, [string, string]> = {
  watch: ['The Watch', 'Security and the capacity to act. Also concentrates power.'],
  academy: ['The Academy', 'Education, and more of whatever the curriculum cultivates.'],
  market: ['The Market', 'Prosperity. Under a House charter it also widens inequality.'],
  archive: ['House of Records', 'Completeness of the record. A record not funded decays.'],
}

const LABELS: Record<string, string> = {
  security: 'Security',
  prosperity: 'Prosperity',
  equity: 'Fair distribution',
  corruption: 'Misuse of power',
  concentration: 'Concentration of power',
  capacity: 'State capacity',
  records: 'Preserved record',
  education: 'Education',
  threat: 'External threat',
  stability: 'Stability',
}

export function Governance({ s, set, onClose, onHover }: { s: GameState; set: Set; onClose: () => void; onHover: (p: Pillar | null) => void }) {
  const allocating = s.founder.stage === 'allocate'
  const budget = budgetFor(s)
  const [a, setA] = useState<Allocation>({ watch: 0, academy: 0, market: 0, archive: 0 })
  const used = PILLARS.reduce((t, p) => t + a[p], 0)
  const left = budget - used
  const preview = allocationDelta(s, a)
  const bump = (p: Pillar, v: number) => {
    sound.chime(v > 0)
    setA((x) => ({ ...x, [p]: Math.max(0, x[p] + v) }))
  }
  useEscape(allocating ? undefined : onClose)
  return (
    <div className="g-gov" role="region" aria-label="Governance view">
      <div className="g-gov-head">
        <div>
          <div className="g-eyebrow">The founder’s view · Year {s.year}</div>
          <h2>Governance</h2>
        </div>
        {!allocating && (
          <button className="g-btn ghost" onClick={onClose}>
            Return to the streets <Key k="G" />
          </button>
        )}
      </div>
      <div className="g-gov-body">
        <Ledger s={s} />
        {allocating && (
          <section className="g-treasury" aria-label="The treasury">
            <h3>The treasury</h3>
            <p>
              A generation is about to pass. Revenue for the coming years is <b>{budget}</b> measures, set by the city’s prosperity. Whatever you leave unfunded will decline.
            </p>
            <div className="g-purse" aria-live="polite">
              {left > 0 ? `${left} measure${left === 1 ? '' : 's'} to assign` : left === 0 ? 'All measures assigned' : 'Over budget'}
            </div>
            {PILLARS.map((p) => (
              <div className="g-pillar" key={p} onMouseEnter={() => onHover(p)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(p)}>
                <div className="tx">
                  <b>{PILLAR_INFO[p][0]}</b>
                  <span>{PILLAR_INFO[p][1]}</span>
                  {a[p] === 0 && <em>Unfunded: will decline</em>}
                </div>
                <div className="st">
                  <button onClick={() => bump(p, -1)} disabled={a[p] === 0} aria-label={`Less for ${PILLAR_INFO[p][0]}`}>
                    −
                  </button>
                  <span className="coins" aria-label={`${a[p]} measures`}>
                    {Array.from({ length: Math.max(1, a[p]) }, (_, k) => (
                      <i key={k} className={a[p] ? '' : 'empty'} />
                    ))}
                  </span>
                  <button onClick={() => bump(p, 1)} disabled={left <= 0} aria-label={`More for ${PILLAR_INFO[p][0]}`}>
                    +
                  </button>
                </div>
              </div>
            ))}
            {used > 0 && (
              <div className="g-preview">
                {Object.entries(preview.actual ?? {})
                  .filter(([, v]) => Math.abs(v as number) >= 1)
                  .map(([k, v]) => (
                    <span key={k} className={(v as number) > 0 === (k !== 'threat' && k !== 'concentration') ? 'up' : 'down'}>
                      {LABELS[k] ?? k} {(v as number) > 0 ? '+' : '−'}
                      {Math.abs(Math.round(v as number))}
                    </span>
                  ))}
              </div>
            )}
            <button
              className="g-btn seal"
              disabled={left !== 0}
              onClick={() => {
                sound.bell(2)
                set((x) => allocate(x, a))
              }}
            >
              Let the years pass
            </button>
          </section>
        )}
      </div>
    </div>
  )
}

/* ---------- the consequence of a decree ---------- */

export function consequenceLines(s: GameState): Line[] {
  const d = DECISION_INDEX[s.log[s.log.length - 1]?.id ?? '']
  const entry = [...s.log].reverse().find((l) => l.kind === 'decision')
  if (!entry) return []
  const dec = DECISION_INDEX[entry.id]
  const o = dec?.options.find((x) => x.id === s.choices[entry.id])
  const lines: Line[] = [{ who: entry.title, role: `Year ${s.year}`, text: entry.text, kind: 'narration' }]
  if (o) lines.push({ who: 'In the streets, they say', text: o.publicReading(s), kind: 'street' })
  void d
  return lines
}

/* ---------- years pass ---------- */

export function YearsPass({ s, onDone }: { s: GameState; onDone: () => void }) {
  const fired = s.founder.interlude
  const events = fired.map((id) => [...s.log].reverse().find((l) => l.id === id)).filter(Boolean)
  const next = s.founder.act + 1
  const [show, setShow] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setShow((n) => n + 1), document.documentElement.classList.contains('reduced') ? 50 : 1600)
    return () => window.clearInterval(t)
  }, [])
  const btn = useRef<HTMLButtonElement>(null)
  const ready = show > events.length
  useEffect(() => {
    if (ready) btn.current?.focus()
  }, [ready])
  return (
    <div className="g-years" role="dialog" aria-label="Years pass">
      <div className="g-years-in">
        <div className="g-eyebrow">Time passes</div>
        <div className="g-big">25 years</div>
        <p className="g-sub">A generation grows up inside the institutions you made. For them, these are simply how things are.</p>
        <ol className="g-events">
          {events.map((e, k) => (
            <li key={e!.id} className={k < show ? 'in' : ''}>
              <b>{e!.title}</b>
              <span>{e!.text}</span>
            </li>
          ))}
        </ol>
        <button ref={btn} className="g-btn seal" style={{ visibility: ready ? 'visible' : 'hidden' }} onClick={onDone}>
          {next >= 4 ? 'The founder’s era ends' : `Begin Act ${['I', 'II', 'III', 'IV'][next]}`}
        </button>
      </div>
    </div>
  )
}

/* ---------- the reversal ---------- */

export function ReversalCine({ s, onDone }: { s: GameState; onDone: () => void }) {
  const lines = ['Security', 'Prosperity', 'Fair distribution', 'Misuse of power', 'Concentration of power', 'Trust in government', 'What citizens believe']
  const [step, setStep] = useState(0)
  const [gone, setGone] = useState(0)
  useEffect(() => {
    if (step !== 0) return
    const reduced = document.documentElement.classList.contains('reduced')
    const t = window.setInterval(() => setGone((g) => g + 1), reduced ? 80 : 520)
    return () => window.clearInterval(t)
  }, [step])
  useEffect(() => {
    if (step === 0 && gone > lines.length + 1) setStep(1)
  }, [gone, step, lines.length])
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    btn.current?.focus()
  }, [step])
  return (
    <div className="g-years reversal" role="dialog" aria-label="The founder's era ends">
      <div className="g-years-in">
        {step === 0 && (
          <>
            <div className="g-eyebrow">The Founder’s Ledger</div>
            <ul className="g-vanish">
              {lines.map((l, k) => (
                <li key={l} className={k < gone ? 'gone' : ''}>
                  <span>{l}</span>
                  <em>{k < gone ? 'No longer available to you' : ''}</em>
                </li>
              ))}
            </ul>
          </>
        )}
        {step === 1 && (
          <>
            <div className="g-eyebrow">Year {s.year}</div>
            <div className="g-big">The founder’s generation passes.</div>
            <p className="g-sub">The city continues. Its institutions outlive the one who made them, and so does everything they make possible, or impossible, for the people who come after.</p>
            <button ref={btn} className="g-btn seal" onClick={() => setStep(2)}>
              Continue
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <div className="g-eyebrow">Eighty years later</div>
            <div className="g-big">You are Ione Pell.</div>
            <p className="g-sub">A copyist in the River Ward. You hold no office. You cannot see the ledger, open the governance view, or command anyone. Your uncle, Hal Pell, is a steward of the Ferrymen’s Guild. He did not come home last night.</p>
            <button ref={btn} className="g-btn seal" onClick={onDone}>
              Wake
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function EdictDoc({ s, onClose }: { s: GameState; onClose: () => void }) {
  const btn = useAutoFocus<HTMLButtonElement>()
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="The Harbour Edict">
      <div className="g-edict">
        <div className="g-eyebrow">Posted by order · Year {s.year}</div>
        <h2>The Harbour Edict</h2>
        <p>{edictText(s)}</p>
        <div className="g-wax" aria-hidden />
        <button ref={btn} className="g-btn seal" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  )
}

export function FirstJudgment({ set, onDone }: { set: Set; onDone: () => void }) {
  const [j, setJ] = useState<JudgmentId | null>(null)
  const [conf, setConf] = useState(50)
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="Your first judgment">
      <div className="g-scroll">
        <div className="g-eyebrow">Before you look into it</div>
        <h2>What do you think is happening?</h2>
        <p className="g-sit">This is a provisional judgment. You can revise it at any point in your journal as you learn more.</p>
        <Judgments value={j} onChange={setJ} />
        <label className="g-conf">
          How confident are you? <b>{conf}%</b>
          <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => setConf(Number(e.target.value))} />
        </label>
        <div className="g-actions">
          <button
            className="g-btn seal"
            disabled={!j}
            onClick={() => {
              set((x) => enterCitizen(recordJudgment(x, j!, conf, 'initial')))
              onDone()
            }}
          >
            Go out into the city
          </button>
        </div>
      </div>
    </div>
  )
}

function Judgments({ value, onChange }: { value: JudgmentId | null; onChange: (j: JudgmentId) => void }) {
  return (
    <div className="g-judgments" role="radiogroup" aria-label="Judgment">
      {(Object.keys(JUDGMENT_LABEL) as JudgmentId[]).map((k) => (
        <button key={k} role="radio" aria-checked={value === k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>
          <span className="dot" />
          {JUDGMENT_LABEL[k]}
        </button>
      ))}
    </div>
  )
}

/* ---------- findings ---------- */

export function Findings({ s, ids, onClose }: { s: GameState; ids: string[]; onClose: () => void }) {
  const v = citizenView(s)
  const ev = v.evidence.filter((e) => ids.includes(e.id))
  const btn = useAutoFocus<HTMLButtonElement>()
  useEscape(onClose)
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="What you found">
      <div className="g-papers">
        {ev.map((e, k) => (
          <article className="g-paper" key={e.id} style={{ transform: `rotate(${(k % 2 ? 1 : -1) * 0.8}deg)` }}>
            <div className="src">{e.source}</div>
            <h3>{e.title}</h3>
            <p>{e.body}</p>
          </article>
        ))}
        <div className="g-actions">
          <button ref={btn} className="g-btn seal" onClick={onClose}>
            Add to journal
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------- the journal ---------- */

export function Journal({ s, set, onClose, onTravel, onDecide, places }: { s: GameState; set: Set; onClose: () => void; onTravel: (id: string) => void; onDecide: () => void; places: { id: string; name: string; note?: string }[] }) {
  const v = citizenView(s)
  const [tab, setTab] = useState<'evidence' | 'compare' | 'judgment' | 'places'>('evidence')
  const [cmp, setCmp] = useState<string[]>([])
  const cur = v.judgments[v.judgments.length - 1]
  const [j, setJ] = useState<JudgmentId>(cur?.judgment ?? 'undetermined')
  const [conf, setConf] = useState(cur?.confidence ?? 50)
  const [saved, setSaved] = useState(false)
  useEscape(onClose)
  const toggleCmp = (id: string) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c.slice(-1), id]))
  const pair = cmp.map((id) => v.evidence.find((e) => e.id === id)).filter(Boolean)
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="Your journal">
      <div className="g-journal">
        <header>
          <div>
            <div className="g-eyebrow">Ione Pell’s journal · Year {v.year}</div>
            <h2>The Harbour Edict</h2>
          </div>
          <div className="g-days" aria-label={`${v.attention} of ${v.attentionMax} days left`}>
            {Array.from({ length: v.attentionMax }, (_, k) => (
              <i key={k} className={k < v.attention ? 'on' : ''} />
            ))}
            <span>
              {v.attention} day{v.attention === 1 ? '' : 's'} left
            </span>
          </div>
          <button className="g-btn ghost" onClick={onClose}>
            Close <Key k="J" />
          </button>
        </header>
        <nav className="g-tabs" role="tablist">
          {(
            [
              ['evidence', `Evidence (${v.evidence.length})`],
              ['compare', 'Side by side'],
              ['judgment', 'My judgment'],
              ['places', 'Places'],
            ] as const
          ).map(([id, l]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
              {l}
            </button>
          ))}
        </nav>
        <div className="g-jbody">
          {tab === 'evidence' && (
            <div className="g-evlist">
              {v.evidence.map((e) => {
                const r = v.rated[e.id]
                return (
                  <article key={e.id} className={`g-ev ${r ?? ''}`}>
                    <div className="src">{e.source}</div>
                    <h3>{e.title}</h3>
                    <p>{e.body}</p>
                    <div className="g-rate" role="group" aria-label="How credible is this?">
                      <button aria-pressed={r === 'credible'} onClick={() => set((x) => rateEvidence(x, e.id, r === 'credible' ? null : 'credible'))}>
                        Credible
                      </button>
                      <button aria-pressed={r === 'doubtful'} onClick={() => set((x) => rateEvidence(x, e.id, r === 'doubtful' ? null : 'doubtful'))}>
                        Doubtful
                      </button>
                      <button aria-pressed={cmp.includes(e.id)} onClick={() => toggleCmp(e.id)}>
                        {cmp.includes(e.id) ? 'On the desk' : 'Put on the desk'}
                      </button>
                    </div>
                  </article>
                )
              })}
              {!v.evidence.length && <p className="g-muted">Nothing yet. Go out and look.</p>}
            </div>
          )}
          {tab === 'compare' && (
            <div>
              <p className="g-muted">Put two accounts on the desk to read them side by side. The journal does not tell you which is right.</p>
              <div className="g-desk">
                {[0, 1].map((k) => {
                  const e = pair[k]
                  return e ? (
                    <article key={k} className="g-paper">
                      <div className="src">{e.source}</div>
                      <h3>{e.title}</h3>
                      <p>{e.body}</p>
                      <button className="g-btn ghost" onClick={() => toggleCmp(e.id)}>
                        Take off the desk
                      </button>
                    </article>
                  ) : (
                    <div key={k} className="g-slot">
                      Choose an account
                      <select aria-label={`Account ${k + 1}`} value="" onChange={(ev) => ev.target.value && toggleCmp(ev.target.value)}>
                        <option value="">—</option>
                        {v.evidence
                          .filter((x) => !cmp.includes(x.id))
                          .map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.source}: {x.title}
                            </option>
                          ))}
                      </select>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          {tab === 'judgment' && (
            <div>
              <div className="g-history">
                {v.judgments.map((jj, k) => (
                  <span key={k}>
                    {k ? '→ ' : ''}
                    {JUDGMENT_LABEL[jj.judgment]} ({jj.confidence}%)
                  </span>
                ))}
              </div>
              <Judgments value={j} onChange={(x) => (setJ(x), setSaved(false))} />
              <label className="g-conf">
                Confidence <b>{conf}%</b>
                <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => (setConf(Number(e.target.value)), setSaved(false))} />
              </label>
              <div className="g-actions">
                <button
                  className="g-btn seal"
                  disabled={saved || (cur && cur.judgment === j && cur.confidence === conf)}
                  onClick={() => {
                    set((x) => recordJudgment(x, j, conf, 'revision'))
                    setSaved(true)
                  }}
                >
                  {saved ? 'Recorded' : 'Record this revision'}
                </button>
                <button className="g-btn" onClick={onDecide}>
                  I am ready to decide
                </button>
              </div>
            </div>
          )}
          {tab === 'places' && (
            <div>
              <p className="g-muted">Walk there yourself, or choose a place to walk there automatically.</p>
              <ul className="g-places">
                {places.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => onTravel(p.id)}>
                      <b>{p.name}</b>
                      {p.note && <span>{p.note}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- final decision ---------- */

export function Finals({ s, set, onClose }: { s: GameState; set: Set; onClose: () => void }) {
  const v = citizenView(s)
  const cur = v.judgments[v.judgments.length - 1]
  const [j, setJ] = useState<JudgmentId>(cur?.judgment ?? 'undetermined')
  const [conf, setConf] = useState(cur?.confidence ?? 50)
  const [choice, setChoice] = useState<string | null>(null)
  const canBack = v.attention > 0
  useEscape(canBack ? onClose : undefined)
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="Your decision">
      <div className="g-scroll">
        <div className="g-eyebrow">{v.attention > 0 ? 'Before the Edict is confirmed' : 'The Edict is confirmed tomorrow'}</div>
        <h2>What will you do?</h2>
        <p className="g-sit">First, your final judgment of what is happening.</p>
        <Judgments value={j} onChange={setJ} />
        <label className="g-conf">
          Confidence <b>{conf}%</b>
          <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => setConf(Number(e.target.value))} />
        </label>
        <p className="g-sit" style={{ marginTop: 18 }}>
          Then, what you will do. These are the options your city leaves you.
        </p>
        <div className="g-seals small" role="radiogroup" aria-label="Your action">
          {v.finals.map((f) => (
            <button key={f.id} role="radio" aria-checked={choice === f.id} className={`g-seal ${choice === f.id ? 'on' : ''}`} onClick={() => setChoice(f.id)}>
              <span className="lb">{f.label}</span>
              <span className="sm">{f.detail}</span>
            </button>
          ))}
        </div>
        <div className="g-actions">
          <button
            className="g-btn seal"
            disabled={!choice}
            onClick={() => {
              sound.bell(3)
              set((x) => decide(recordJudgment(x, j, conf, 'final'), choice!))
              onClose()
            }}
          >
            Commit to this
          </button>
          {canBack && (
            <button className="g-btn ghost" onClick={onClose}>
              Keep investigating
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- pause ---------- */

export function Pause({ onResume, onTitle, onCompanion, onChronicle, reduced, setReduced, citizen }: { onResume: () => void; onTitle: () => void; onCompanion: () => void; onChronicle: () => void; reduced: boolean; setReduced: (v: boolean) => void; citizen: boolean }) {
  const [vol, setVol] = useState(sound.volume)
  const [muted, setMuted] = useState(sound.muted)
  const first = useAutoFocus<HTMLButtonElement>()
  useEscape(onResume)
  const help = useMemo(
    () => [
      ['W A S D / arrows', 'walk'],
      ['Shift', 'run'],
      ['Click the ground', 'walk there'],
      ['Drag, Q / R', 'turn the camera'],
      ['Wheel', 'zoom'],
      ['E', 'talk, inspect, continue'],
      [citizen ? 'J' : 'G', citizen ? 'journal' : 'governance view'],
      ['C', 'philosophical companion'],
      ['H', citizen ? 'public chronicle' : 'chronicle'],
      ['Esc', 'pause'],
    ],
    [citizen],
  )
  return (
    <div className="g-modal" role="dialog" aria-modal aria-label="Paused">
      <div className="g-scroll pause">
        <h2>Paused</h2>
        <div className="g-menu">
          <button ref={first} className="g-btn seal" onClick={onResume}>
            Resume
          </button>
          <button className="g-btn" onClick={onCompanion}>
            Philosophical companion
          </button>
          <button className="g-btn" onClick={onChronicle}>
            {citizen ? 'Public chronicle' : 'Chronicle'}
          </button>
          <button className="g-btn ghost" onClick={onTitle}>
            Save and return to title
          </button>
        </div>
        <div className="g-settings">
          <label>
            Volume
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={vol}
              onChange={(e) => {
                setVol(Number(e.target.value))
                sound.setVolume(Number(e.target.value))
              }}
            />
          </label>
          <label className="chk">
            <input type="checkbox" checked={muted} onChange={() => setMuted(sound.toggleMute())} /> Mute
          </label>
          <label className="chk">
            <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} /> Reduce motion
          </label>
        </div>
        <table className="g-help">
          <tbody>
            {help.map(([k, v]) => (
              <tr key={k}>
                <th>{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
