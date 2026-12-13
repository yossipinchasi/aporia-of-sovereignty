import { useEffect, useMemo, useState } from 'react'
import { initialState } from '../sim/state'
import { STRATEGIES } from '../sim/engine'
import { REALITY_LABEL } from '../sim/citizen'
import type { RealityId } from '../sim/types'
import { CityMap } from './CityMap'

function Backdrop({ act = 2 }: { act?: number }) {
  const s = useMemo(() => {
    const b = initialState('', 11)
    return {
      ...b,
      founder: { ...b.founder, act },
      inst: { ...b.inst, rule: 'mixed' as const, academy: 'disputation' as const, records: 'open' as const, charter: 'balance' as const },
      actual: { ...b.actual, prosperity: 55 },
    }
  }, [act])
  return (
    <div className="backmap" aria-hidden>
      <CityMap state={s} ambient />
    </div>
  )
}

export function TitleScreen({
  canContinue,
  onNew,
  onContinue,
  onDemo,
  onCredits,
}: {
  canContinue: boolean
  onNew: () => void
  onContinue: () => void
  onDemo: () => void
  onCredits: () => void
}) {
  return (
    <main className="stage">
      <Backdrop />
      <div className="title-card">
        <div className="smallcaps" style={{ color: 'var(--gold-soft)' }}>
          A philosophical strategy game
        </div>
        <h1>The Aporia of Sovereignty</h1>
        <div className="sub">Who Judges the Judge?</div>
        <div className="rule-orn" aria-hidden>
          ✦
        </div>
        <div className="title-actions">
          {canContinue && (
            <button className="btn gold" onClick={onContinue}>
              Continue
            </button>
          )}
          <button className={canContinue ? 'btn' : 'btn gold'} onClick={onNew}>
            Found a civilization
          </button>
          <button className="btn" onClick={onDemo}>
            Demonstration
          </button>
          <button className="btn" onClick={onCredits}>
            Sources & credits
          </button>
        </div>
        <div className="credit">Created by Yossi Pinchasi · Contemporary Civilization, Columbia University</div>
      </div>
    </main>
  )
}

const NARRATION = [
  'Before there were laws, there were judgments.',
  'Before there was government, there was disagreement.',
  'A civilization is waiting to be founded.',
  'Its people need security, institutions, and a shared political order.',
  'You must decide who will govern, what citizens will learn, and where authority will end.',
  'The civilization you build will inherit your answers.',
]

export function Opening({ onDone, reduced }: { onDone: () => void; reduced: boolean }) {
  const [n, setN] = useState(reduced ? NARRATION.length : 1)
  useEffect(() => {
    if (n >= NARRATION.length) return
    const t = setTimeout(() => setN(n + 1), 2300)
    return () => clearTimeout(t)
  }, [n])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDone()
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (n < NARRATION.length) setN(NARRATION.length)
        else onDone()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n, onDone])
  return (
    <main className="stage" onClick={() => (n < NARRATION.length ? setN(NARRATION.length) : onDone())}>
      <Backdrop act={0} />
      <div className="narration" aria-live="polite">
        {NARRATION.slice(0, n).map((l, k) => (
          <p key={k} className="line" style={{ marginBottom: k === 1 || k === 3 ? '1.2em' : '0.3em' }}>
            {l}
          </p>
        ))}
        {n >= NARRATION.length && (
          <button className="btn gold line" style={{ marginTop: 26, color: 'var(--gold-soft)' }} onClick={onDone}>
            Begin
          </button>
        )}
      </div>
      <button className="linkish skip" onClick={onDone}>
        Skip
      </button>
    </main>
  )
}

export function Naming({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    onStart(name.trim() || 'Aletheia')
  }
  return (
    <main className="stage">
      <Backdrop act={0} />
      <form className="naming" onSubmit={submit}>
        <label htmlFor="civname">What will your city be called?</label>
        <input id="civname" autoFocus maxLength={28} value={name} placeholder="Aletheia" onChange={(e) => setName(e.target.value)} autoComplete="off" />
        <div className="hint">Your choices, and the name, determine the course of its history.</div>
        <button className="btn gold" type="submit" style={{ marginTop: 34, color: 'var(--gold-soft)' }}>
          Found the city
        </button>
      </form>
    </main>
  )
}

export function DemoScreen({ onPlay, onBack }: { onPlay: (strategyId: string, reality: RealityId | null, name: string) => void; onBack: () => void }) {
  const [reality, setReality] = useState<RealityId | ''>('')
  return (
    <main className="stage" style={{ alignItems: 'start' }}>
      <Backdrop />
      <div className="title-card" style={{ maxWidth: 820 }}>
        <div className="smallcaps" style={{ color: 'var(--gold-soft)' }}>
          Demonstration mode
        </div>
        <h1 style={{ fontSize: 48 }}>Present the reversal</h1>
        <p className="ui" style={{ color: 'rgba(245,240,230,0.75)', maxWidth: 620, margin: '10px auto' }}>
          Each preset plays the founder’s era through the same engine a normal game uses, then takes you to the reversal. Nothing about normal play is changed. To show the founder phase, start a normal game instead. See the demonstration guide in docs/DEMO_GUIDE.md.
        </p>
        <div style={{ margin: '14px 0' }}>
          <label className="ui" style={{ color: 'rgba(245,240,230,0.8)' }}>
            Underlying reality:{' '}
            <select value={reality} onChange={(e) => setReality(e.target.value as RealityId | '')}>
              <option value="">Let the simulation decide (normal)</option>
              {(Object.keys(REALITY_LABEL) as RealityId[]).map((r) => (
                <option key={r} value={r}>
                  {REALITY_LABEL[r]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="demo-list">
          {STRATEGIES.map((s) => (
            <div className="demo-item" key={s.id}>
              <div>
                <h4>{s.label}</h4>
                <p>{s.description}</p>
              </div>
              <button className="btn gold" style={{ color: 'var(--gold-soft)' }} onClick={() => onPlay(s.id, reality || null, demoName(s.id))}>
                Play
              </button>
            </div>
          ))}
        </div>
        <button className="btn" style={{ color: 'var(--ivory)' }} onClick={onBack}>
          Back
        </button>
      </div>
    </main>
  )
}

const demoName = (id: string) => ({ unity: 'Concordia', open: 'Parrhesia', mixed: 'Mesotes', rights: 'Isegoria', records: 'Mnemosyne' })[id] ?? 'Aletheia'

export function Credits({ onBack }: { onBack: () => void }) {
  return (
    <main className="stage" style={{ alignItems: 'start' }}>
      <Backdrop />
      <div className="title-card" style={{ maxWidth: 760, textAlign: 'left' }}>
        <h1 style={{ fontSize: 46, textAlign: 'center' }}>Sources & Credits</h1>
        <div className="rule-orn">✦</div>
        <p>
          <i>The Aporia of Sovereignty</i> was created by Yossi Pinchasi for Contemporary Civilization at Columbia University. It accompanies the essay <i>Who Judges the Judge?</i>
        </p>
        <h3 className="display" style={{ fontSize: 26, marginTop: 26 }}>
          Primary texts
        </h3>
        <ul>
          <li>Plato, <i>Republic</i>, Book III 414b–415d; Book IV 430d–432b, 441e–442d. Quotations from the B. Jowett translation.</li>
          <li>Niccolò Machiavelli, <i>The Prince</i>, chapters IX, XVII–XIX. Quotations from the W. K. Marriott translation (1908).</li>
          <li>Thomas Hobbes, <i>Leviathan</i> (1651), chapters XIII–XIV, XVII, XVIII, XXI, XXIX.</li>
          <li>John Locke, <i>Second Treatise of Government</i> (1690), §13, §§87–99, §149, §222, §225, §§240–243.</li>
        </ul>
        <p className="ui" style={{ color: 'rgba(245,240,230,0.7)' }}>
          Every quotation was checked word for word against the public-domain Project Gutenberg texts of these translations (Republic #1497, The Prince #1232, Leviathan #3207, Second Treatise #7370). They have not been checked against the course editions, whose translations and pagination may differ. The in-game Commonplace Book has a source ledger linking each mechanic to its textual basis.
        </p>
        <h3 className="display" style={{ fontSize: 26, marginTop: 26 }}>
          Typefaces
        </h3>
        <p className="ui" style={{ color: 'rgba(245,240,230,0.7)' }}>
          Cormorant Garamond, EB Garamond, and IBM Plex Sans, all under the SIL Open Font License.
        </p>
        <h3 className="display" style={{ fontSize: 26, marginTop: 26 }}>
          A note on the model
        </h3>
        <p className="ui" style={{ color: 'rgba(245,240,230,0.7)' }}>
          The simulation is a philosophical thought experiment expressed as a fictional model. Its numbers are not validated measurements of political behaviour, and it never assigns a legitimacy score. All characters and places are fictional.
        </p>
        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <button className="btn" style={{ color: 'var(--ivory)' }} onClick={onBack}>
            Back
          </button>
        </div>
      </div>
    </main>
  )
}
