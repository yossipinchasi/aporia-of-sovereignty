import { useEffect } from 'react'
import { REALITY_LABEL, edictSupport, edictSupportByGroup, edictText, traces, whatHappened, whatRemainedUncertain } from '../sim/citizen'
import { judgmentStory, summarize } from '../sim/analysis'
import { recordHistory } from '../sim/save'
import type { GameState } from '../sim/types'

type Set = (f: (s: GameState) => GameState) => void

const REL_LABEL = { sound: 'sound', partial: 'partial', unreliable: 'unreliable', framing: 'framing' } as const

export function Revelation({ s, set }: { s: GameState; set: Set }) {
  const c = s.citizen!
  const js = judgmentStory(s)
  const ts = traces(s)
  const sup = Math.round(edictSupport(s))
  const byGroup = edictSupportByGroup(s)
  useEffect(() => {
    recordHistory(summarize(s))
    window.scrollTo({ top: 0 })
  }, [s])
  const delay = (k: number) => ({ animationDelay: `${0.25 + k * 0.35}s` })
  return (
    <main className="revelation">
      <div className="rev-inner">
        <header className="rev-head">
          <div className="smallcaps" style={{ color: 'var(--gold)' }}>
            The Revelation
          </div>
          <h1>What lay behind the Edict</h1>
          <p className="ui" style={{ color: 'rgba(245,240,230,0.6)', maxWidth: 620, margin: '0 auto' }}>
            These are the facts of this fictional world as the simulation set them, beside what each party could see. They are not a verdict on whether you judged rightly.
          </p>
        </header>

        <section className="outcome" aria-label="What happened next">
          <div className="smallcaps" style={{ color: 'var(--terracotta-soft)', marginBottom: 10 }}>
            What happened next
          </div>
          {c.outcome}
        </section>

        <div className="plates">
          <div className="plate truth" style={delay(0)}>
            <div className="pn">I</div>
            <h3>What actually happened</h3>
            <p>
              <b>{REALITY_LABEL[c.reality]}.</b>
            </p>
            <p>{whatHappened(s)}</p>
          </div>
          <div className="plate" style={delay(1)}>
            <div className="pn">II</div>
            <h3>What the government reported</h3>
            <p className="italic">“{edictText(s)}”</p>
          </div>
          <div className="plate" style={delay(2)}>
            <div className="pn">III</div>
            <h3>What citizens believed</h3>
            <p>About {Math.round(sup / 10)} in 10 citizens supported the Edict.</p>
            <ul>
              {byGroup
                .slice()
                .sort((a, b) => b.support - a.support)
                .map((g) => (
                  <li key={g.id}>
                    {g.name}: {g.support >= 66 ? 'largely for' : g.support >= 54 ? 'leaning for' : g.support >= 46 ? 'divided' : g.support >= 34 ? 'leaning against' : 'largely against'}
                  </li>
                ))}
            </ul>
          </div>
          <div className="plate" style={delay(3)}>
            <div className="pn">IV</div>
            <h3>What you could discover</h3>
            <ul>
              {js.consulted.map((e) => (
                <li key={e.id}>
                  {e.source}
                  <span className={`rel ${e.reliability}`}>{REL_LABEL[e.reliability]}</span>
                  {e.rated && <span className="muted"> · you rated it {e.rated}</span>}
                </li>
              ))}
              {js.consulted.length === 0 && <li>You read only the Edict.</li>}
            </ul>
            {js.unavailable.length > 0 && (
              <>
                <p style={{ marginTop: 10, marginBottom: 4 }}>Closed to you:</p>
                <ul>
                  {js.unavailable.map((u) => (
                    <li key={u.id}>{u.label}</li>
                  ))}
                </ul>
              </>
            )}
            {js.notTaken.length > 0 && (
              <>
                <p style={{ marginTop: 10, marginBottom: 4 }}>Open to you, but not pursued:</p>
                <ul>
                  {js.notTaken.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="plate" style={delay(4)}>
            <div className="pn">V</div>
            <h3>What remained uncertain</h3>
            <ul>
              {whatRemainedUncertain(s).map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
          <div className="plate" style={delay(5)}>
            <div className="pn">VI</div>
            <h3>What you concluded</h3>
            {js.first && (
              <p>
                At first: “{js.first.label}” ({js.first.confidence}% confident).
              </p>
            )}
            {js.last && (
              <p>
                Finally: “{js.last.label}” ({js.last.confidence}% confident).
              </p>
            )}
            <p className="muted">{js.revised > 0 ? `You revised your judgment ${js.revised} time${js.revised > 1 ? 's' : ''}.` : 'You did not revise your judgment along the way.'}</p>
            <div className="timeline" aria-label="Confidence over the investigation">
              {js.marks.map((m, k) => (
                <div className="tm" key={k} title={m.label}>
                  <div className="b" style={{ height: Math.max(4, m.confidence * 0.6) }} />
                  day {m.at}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="ui" style={{ color: 'rgba(245,240,230,0.55)', textAlign: 'center', marginTop: 14 }}>
          Reliability labels describe each source’s relation to the facts in this playthrough. “Framing” means the source reports a stance or an opinion, not evidence.
        </p>

        <section className="causal" aria-label="How your founding shaped this">
          <h2>How your founding shaped this judgment</h2>
          <p className="ui" style={{ color: 'rgba(245,240,230,0.6)', textAlign: 'center', maxWidth: 680, margin: '0 auto 16px' }}>
            Each line below records a dependency the simulation actually implemented between a founding choice and your situation as a citizen.
          </p>
          {ts.map((t, k) => (
            <div className="trace" key={k} style={{ animationDelay: `${2.4 + k * 0.18}s` }}>
              <div className="f">{t.founding}</div>
              <div className="arrow" aria-hidden>
                ⟶
              </div>
              <div className="c">
                {t.citizen}
                <span className="enc">{t.encountered ? 'You encountered this' : 'You did not test this during your investigation'}</span>
              </div>
            </div>
          ))}
        </section>

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <button className="btn gold" style={{ color: 'var(--gold-soft)' }} onClick={() => set((x) => ({ ...x, phase: 'portrait' }))}>
            The Civilization You Created
          </button>
        </div>
      </div>
    </main>
  )
}
