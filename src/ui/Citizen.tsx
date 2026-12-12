import { useEffect, useRef, useState } from 'react'
import { JUDGMENT_LABEL, citizenView, decide, rateEvidence, recordJudgment, takeAction, type CitizenView } from '../sim/citizen'
import type { GameState, JudgmentId } from '../sim/types'
import { CityMap, type MapMarker } from './CityMap'

type Set = (f: (s: GameState) => GameState) => void

/**
 * The citizen screen renders only `citizenView(s)`, which carries no
 * actual-condition values and no reliability ratings, plus the map. The
 * map shows institutions as buildings a citizen can see from the street.
 */
export function CitizenScreen({ s, set }: { s: GameState; set: Set }) {
  const v = citizenView(s)
  const [sel, setSel] = useState<string | null>(null)
  const [deciding, setDeciding] = useState(false)
  const markers: Record<string, MapMarker> = {}
  for (const a of v.actions) {
    if (a.id === 'compare') continue
    const st: MapMarker['state'] = a.taken ? 'taken' : a.status.available ? 'open' : 'closed'
    const prev = markers[a.place]
    if (!prev || prev.state === 'taken') markers[a.place] = { state: st }
  }
  const act = (id: string) => set((x) => takeAction(x, id))
  return (
    <div className="workspace">
      <div className="mapcol">
        <div className="mapwrap">
          <CityMap state={s} selected={sel} onSelect={(id) => setSel(id === sel ? null : id)} markers={markers} />
          <div className="vignette" />
          {sel && <PlaceTip v={v} place={sel} act={act} close={() => setSel(null)} />}
        </div>
      </div>
      <aside className="deskcol notebook" aria-label="Your notebook">
        <div className="desk">
          <header className="act-head">
            <div className="smallcaps" style={{ color: 'var(--terracotta)' }}>
              Year {v.year} · The Harbour Edict
            </div>
            <h2 tabIndex={-1}>{v.persona.name}</h2>
            <div className="epi">
              A {v.persona.role}. {v.persona.relation}
            </div>
          </header>
          <Attention v={v} />
          <Judgment s={s} set={set} v={v} />
          <div className="section-label smallcaps">What you can do</div>
          <div className="action-list">
            {v.actions.map((a) => {
              const closed = !a.status.available
              const tooDear = !closed && !a.taken && a.cost > v.attention
              return (
                <button
                  key={a.id}
                  className={`act ${closed ? 'closed' : ''} ${a.taken ? 'taken' : ''}`}
                  disabled={(a.taken && a.id !== 'compare') || tooDear || (closed && a.attempted)}
                  onClick={() => act(a.id)}
                  aria-describedby={`an-${a.id}`}
                >
                  <span className="al">{a.label}</span>
                  <span className="ac">{a.taken && a.id !== 'compare' ? 'Done' : closed ? (a.attempted ? 'Closed to you' : 'Try') : `${a.cost} day${a.cost > 1 ? 's' : ''}`}</span>
                  {(a.attempted || a.status.note) && (
                    <span className="an" id={`an-${a.id}`}>
                      {a.attempted ? a.status.reason : a.status.note}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div className="section-label smallcaps">What you have found ({v.evidence.length})</div>
          <Evidence s={s} set={set} v={v} />
          <div className="section-label smallcaps">Your decision</div>
          {!deciding ? (
            <div>
              <p className="ui muted">
                {v.attention > 0 ? `You have ${v.attention} day${v.attention > 1 ? 's' : ''} left. You can act now or keep looking.` : 'Your time is spent. The Edict is about to be confirmed.'}
              </p>
              <button className="btn primary" onClick={() => setDeciding(true)}>
                Decide what you will do
              </button>
            </div>
          ) : (
            <Finals s={s} set={set} v={v} cancel={() => setDeciding(false)} />
          )}
        </div>
      </aside>
    </div>
  )
}

function Attention({ v }: { v: CitizenView }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0 10px' }}>
      <div className="attention" role="img" aria-label={`${v.attention} of ${v.attentionMax} days left before the Edict is confirmed`}>
        {Array.from({ length: v.attentionMax }, (_, k) => (
          <span key={k} className={`day ${k < v.attentionMax - v.attention ? 'spent' : 'left'}`} />
        ))}
      </div>
      <span className="ui muted">
        {v.attention} of {v.attentionMax} days before the Edict is confirmed
      </span>
    </div>
  )
}

function PlaceTip({ v, place, act, close }: { v: CitizenView; place: string; act: (id: string) => void; close: () => void }) {
  const here = v.actions.filter((a) => a.place === place)
  const titles: Record<string, string> = {
    hall: 'The seat of government',
    academy: 'The Academy',
    granary: 'The Granary',
    market: 'The Market',
    harbour: 'The Harbour',
    archive: 'House of Records',
    press: 'The Press',
    watch: 'The Watch-house',
    tribunal: 'The Court',
    assembly: 'The Assembly Square',
    riverward: 'Hal Pell’s house',
  }
  return (
    <div className="map-tip" role="dialog" aria-label={titles[place] ?? place}>
      <button className="close" onClick={close} aria-label="Close">
        ×
      </button>
      <div className="smallcaps" style={{ color: 'var(--terracotta)' }}>
        From the street
      </div>
      <h4>{titles[place] ?? place}</h4>
      {here.length === 0 && (
        <p className="ui muted" style={{ margin: 0 }}>
          {place === 'hall' ? `The Edict is posted on the doors. Behind them, ${v.sovereign} deliberates. Citizens are not admitted.` : 'There is nothing here for you to do about the Edict.'}
        </p>
      )}
      {here.map((a) => (
        <div key={a.id} style={{ marginTop: 8 }}>
          {a.status.available ? (
            <button className="btn" disabled={(a.taken && a.id !== 'compare') || a.cost > v.attention} onClick={() => act(a.id)}>
              {a.taken && a.id !== 'compare' ? 'Done' : `${a.label} · ${a.cost}d`}
            </button>
          ) : (
            <p className="ui" style={{ margin: 0, color: 'var(--terracotta)' }}>
              {a.status.reason}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

function Judgment({ s, set, v }: { s: GameState; set: Set; v: CitizenView }) {
  const cur = v.judgments[v.judgments.length - 1]
  const [editing, setEditing] = useState(false)
  const [j, setJ] = useState<JudgmentId>(cur?.judgment ?? 'undetermined')
  const [conf, setConf] = useState(cur?.confidence ?? 50)
  void s
  return (
    <div className="judgment" aria-live="polite">
      <div className="smallcaps muted">Your current judgment</div>
      {!editing ? (
        <>
          <div className="jl">{cur ? JUDGMENT_LABEL[cur.judgment] : '—'}</div>
          <div className="ui muted">
            Confidence {cur?.confidence ?? 0}% · {v.judgments.length > 1 ? `revised ${v.judgments.length - 1} time${v.judgments.length > 2 ? 's' : ''}` : 'provisional'}
          </div>
          <button
            className="linkish"
            style={{ marginTop: 8 }}
            onClick={() => {
              setJ(cur?.judgment ?? 'undetermined')
              setConf(cur?.confidence ?? 50)
              setEditing(true)
            }}
          >
            Revise judgment
          </button>
        </>
      ) : (
        <>
          <div className="jopts" role="radiogroup" aria-label="Judgment">
            {(Object.keys(JUDGMENT_LABEL) as JudgmentId[]).map((k) => (
              <button key={k} role="radio" aria-checked={j === k} className="jopt" onClick={() => setJ(k)}>
                <span className="dot" />
                {JUDGMENT_LABEL[k]}
              </button>
            ))}
          </div>
          <label className="conf">
            Confidence: {conf}%
            <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => setConf(Number(e.target.value))} />
          </label>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              className="btn primary"
              onClick={() => {
                set((x) => recordJudgment(x, j, conf, 'revision'))
                setEditing(false)
              }}
            >
              Record
            </button>
            <button className="btn" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Evidence({ s, set, v }: { s: GameState; set: Set; v: CitizenView }) {
  const end = useRef<HTMLDivElement>(null)
  const n = v.evidence.length
  useEffect(() => {
    if (n > 1) end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [n])
  void s
  return (
    <div className="evidence">
      {v.evidence.map((e) => {
        const r = v.rated[e.id]
        return (
          <article className="ev" key={e.id}>
            <div className="src">{e.source}</div>
            <h4>{e.title}</h4>
            <div className="body">{e.body}</div>
            <div className="rate" role="group" aria-label="How credible do you find this?">
              <button aria-pressed={r === 'credible'} onClick={() => set((x) => rateEvidence(x, e.id, r === 'credible' ? null : 'credible'))}>
                I find this credible
              </button>
              <button aria-pressed={r === 'doubtful'} onClick={() => set((x) => rateEvidence(x, e.id, r === 'doubtful' ? null : 'doubtful'))}>
                I doubt this
              </button>
            </div>
          </article>
        )
      })}
      <div ref={end} />
    </div>
  )
}

function Finals({ s, set, v, cancel }: { s: GameState; set: Set; v: CitizenView; cancel: () => void }) {
  const cur = v.judgments[v.judgments.length - 1]
  const [j, setJ] = useState<JudgmentId>(cur?.judgment ?? 'undetermined')
  const [conf, setConf] = useState(cur?.confidence ?? 50)
  const [choice, setChoice] = useState<string | null>(null)
  void s
  return (
    <div>
      <p className="ui">First, your final judgment of what is happening.</p>
      <div className="jopts" role="radiogroup" aria-label="Final judgment">
        {(Object.keys(JUDGMENT_LABEL) as JudgmentId[]).map((k) => (
          <button key={k} role="radio" aria-checked={j === k} className="jopt" onClick={() => setJ(k)}>
            <span className="dot" />
            {JUDGMENT_LABEL[k]}
          </button>
        ))}
      </div>
      <label className="conf">
        Confidence: {conf}%
        <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => setConf(Number(e.target.value))} />
      </label>
      <p className="ui" style={{ marginTop: 16 }}>
        Then, what you will do.
      </p>
      <div className="finals" role="radiogroup" aria-label="Your action">
        {v.finals.map((f) => (
          <button key={f.id} className="final" role="radio" aria-checked={choice === f.id} style={choice === f.id ? { background: 'var(--charcoal)', color: 'var(--ivory)' } : undefined} onClick={() => setChoice(f.id)}>
            <div className="fl">{f.label}</div>
            <div className="fd">{f.detail}</div>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button className="btn primary" disabled={!choice} onClick={() => set((x) => decide(recordJudgment(x, j, conf, 'final'), choice!))}>
          Commit to this
        </button>
        <button className="btn" onClick={cancel}>
          Keep investigating
        </button>
      </div>
    </div>
  )
}
