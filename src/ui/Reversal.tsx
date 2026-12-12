import { useEffect, useState } from 'react'
import { JUDGMENT_LABEL, PERSONA, edictText, enterCitizen, recordJudgment, sovName } from '../sim/citizen'
import type { GameState, JudgmentId } from '../sim/types'

type Set = (f: (s: GameState) => GameState) => void

const LEDGER_LINES = ['Security', 'Prosperity', 'Fair distribution', 'Misuse of power', 'Concentration of power', 'State capacity', 'Preserved record', 'Trust in government']

export function Reversal({ s, set, reduced }: { s: GameState; set: Set; reduced: boolean }) {
  const [step, setStep] = useState(0)
  const [hidden, setHidden] = useState(reduced ? LEDGER_LINES.length : 0)
  useEffect(() => {
    if (step !== 0 || hidden >= LEDGER_LINES.length) return
    const t = setTimeout(() => setHidden(hidden + 1), hidden === 0 ? 1600 : 520)
    return () => clearTimeout(t)
  }, [step, hidden])
  const values: Record<string, number> = {
    Security: s.actual.security,
    Prosperity: s.actual.prosperity,
    'Fair distribution': s.actual.equity,
    'Misuse of power': s.actual.corruption,
    'Concentration of power': s.actual.concentration,
    'State capacity': s.actual.capacity,
    'Preserved record': s.actual.records,
    'Trust in government': s.perceived.trust,
  }
  return (
    <main className="reversal">
      <div className="panel" aria-live="polite">
        {step === 0 && (
          <div>
            <div className="smallcaps" style={{ color: 'var(--gold)' }}>
              Year {s.year - 25} → Year {s.year}
            </div>
            <div className="big" style={{ marginTop: 12 }}>
              Years pass.
            </div>
            <div className="ledger-fade" aria-label="The Founder's Ledger">
              {LEDGER_LINES.map((l, k) => (
                <div className="lf" key={l}>
                  <span>{l}</span>
                  {k < hidden ? <span className="stamp">No longer available to you</span> : <span className="val">{Math.round(values[l])}</span>}
                </div>
              ))}
            </div>
            {hidden >= LEDGER_LINES.length && (
              <button className="btn gold" style={{ color: 'var(--gold-soft)' }} onClick={() => setStep(1)}>
                Continue
              </button>
            )}
          </div>
        )}
        {step === 1 && (
          <div>
            <div className="big">The founder’s generation passes.</div>
            <p className="display" style={{ fontSize: 26, marginTop: 20, color: 'rgba(245,240,230,0.8)' }}>
              {s.name} continues.
            </p>
            <p className="ui" style={{ color: 'rgba(245,240,230,0.6)', maxWidth: 520, margin: '18px auto' }}>
              Its schools, its records, its courts and its powers are now simply the way things are.
            </p>
            <button className="btn gold" style={{ color: 'var(--gold-soft)' }} onClick={() => setStep(2)}>
              Continue
            </button>
          </div>
        )}
        {step === 2 && (
          <div>
            <div className="smallcaps" style={{ color: 'var(--terracotta-soft)' }}>
              Year {s.year} · The River Ward
            </div>
            <div className="big" style={{ marginTop: 12 }}>
              You are {PERSONA.name}, a {PERSONA.role}.
            </div>
            <p className="display" style={{ fontSize: 24, marginTop: 18, color: 'rgba(245,240,230,0.85)' }}>
              You did not found this city. You were born into it.
            </p>
            <p style={{ color: 'rgba(245,240,230,0.7)', maxWidth: 560, margin: '16px auto' }}>
              You learned what its Academy taught. You know what its records let you know. You have whatever powers its laws give you, and nothing more. {PERSONA.relation}
            </p>
            <p style={{ color: 'rgba(245,240,230,0.7)', maxWidth: 560, margin: '16px auto' }}>This morning there is a notice on the doors of the Hall.</p>
            <button className="btn gold" style={{ color: 'var(--gold-soft)' }} onClick={() => setStep(3)}>
              Read the notice
            </button>
          </div>
        )}
        {step === 3 && (
          <div>
            <div className="edict">
              <div className="smallcaps" style={{ textAlign: 'center', color: 'var(--terracotta)' }}>
                By order of {sovName(s)}
              </div>
              <h3>The Harbour Edict</h3>
              <p style={{ marginTop: 14 }}>{edictText(s)}</p>
              <svg className="seal" width="56" height="56" viewBox="0 0 56 56" aria-hidden>
                <circle cx="28" cy="28" r="24" fill="#a35f4b" />
                <circle cx="28" cy="28" r="18" fill="none" stroke="#f5f0e6" strokeWidth="1" opacity="0.6" />
                <path d="M 18 34 L 28 18 L 38 34 Z" fill="none" stroke="#f5f0e6" strokeWidth="1.4" />
              </svg>
            </div>
            <p style={{ color: 'rgba(245,240,230,0.7)', margin: '22px auto 0', maxWidth: 560 }}>
              Some neighbours nod. Others look away. Hal Pell did not come home last night.
            </p>
            <button className="btn gold" style={{ color: 'var(--gold-soft)', marginTop: 16 }} onClick={() => setStep(4)}>
              Continue
            </button>
          </div>
        )}
        {step === 4 && <FirstJudgment set={set} />}
      </div>
    </main>
  )
}

function FirstJudgment({ set }: { set: Set }) {
  const [j, setJ] = useState<JudgmentId | null>(null)
  const [conf, setConf] = useState(50)
  return (
    <div style={{ textAlign: 'left' }}>
      <div className="big" style={{ textAlign: 'center', fontSize: 34 }}>
        Before you look into it, what do you think is happening?
      </div>
      <p className="ui" style={{ textAlign: 'center', color: 'rgba(245,240,230,0.6)', margin: '10px 0 20px' }}>
        This is a provisional judgment. You can revise it at any point as you learn more.
      </p>
      <div role="radiogroup" aria-label="Provisional judgment" style={{ display: 'grid', gap: 8 }}>
        {(Object.keys(JUDGMENT_LABEL) as JudgmentId[]).map((k) => (
          <button key={k} role="radio" aria-checked={j === k} className="jopt" style={{ color: 'var(--ivory)', borderColor: j === k ? 'var(--gold)' : 'rgba(245,240,230,0.25)' }} onClick={() => setJ(k)}>
            <span className="dot" style={{ borderColor: 'var(--ivory)', background: j === k ? 'var(--gold)' : 'transparent' }} />
            {JUDGMENT_LABEL[k]}
          </button>
        ))}
      </div>
      <label className="conf" style={{ marginTop: 16, color: 'rgba(245,240,230,0.8)' }}>
        How confident are you? {conf}%
        <input type="range" min={0} max={100} step={5} value={conf} onChange={(e) => setConf(Number(e.target.value))} />
      </label>
      <div style={{ textAlign: 'center', marginTop: 22 }}>
        <button className="btn gold" style={{ color: 'var(--gold-soft)' }} disabled={!j} onClick={() => set((x) => enterCitizen(recordJudgment(x, j!, conf, 'initial')))}>
          Go out into the city
        </button>
      </div>
    </div>
  )
}
