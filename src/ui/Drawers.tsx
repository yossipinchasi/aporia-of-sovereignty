import { useEffect, useRef, useState } from 'react'
import { COMPANION, COMPANION_INDEX, LEDGER } from '../content/companion'
import { DECISION_INDEX, findOption } from '../content/acts'
import type { GameState } from '../sim/types'

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [onClose])
  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="drawer-head">
          <h2>{title}</h2>
          <button className="btn" onClick={onClose}>
            Close <span className="sr-only">(Escape)</span>
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </div>
    </>
  )
}

export function CompanionDrawer({ initial, onClose }: { initial: string | null; onClose: () => void }) {
  const [tab, setTab] = useState<'entry' | 'all' | 'ledger' | 'about'>(initial ? 'entry' : 'all')
  const [id, setId] = useState<string | null>(initial)
  const entry = id ? COMPANION_INDEX[id] : null
  return (
    <Drawer title="The Commonplace Book" onClose={onClose}>
      <div className="tabs" role="tablist">
        {entry && (
          <button role="tab" aria-selected={tab === 'entry'} onClick={() => setTab('entry')}>
            This dilemma
          </button>
        )}
        <button role="tab" aria-selected={tab === 'all'} onClick={() => setTab('all')}>
          All entries
        </button>
        <button role="tab" aria-selected={tab === 'ledger'} onClick={() => setTab('ledger')}>
          Source ledger
        </button>
        <button role="tab" aria-selected={tab === 'about'} onClick={() => setTab('about')}>
          On quotations
        </button>
      </div>
      {tab === 'entry' && entry && <Entry e={entry} />}
      {tab === 'all' &&
        COMPANION.map((e) => (
          <div key={e.id} className="entry">
            <div className="smallcaps" style={{ color: 'var(--gold)' }}>
              {e.thinker}
            </div>
            <h3>
              <button
                className="linkish"
                style={{ fontFamily: 'var(--serif-display)', fontSize: 24, textTransform: 'none', letterSpacing: 0, color: 'var(--ink)' }}
                onClick={() => {
                  setId(e.id)
                  setTab('entry')
                }}
              >
                {e.work}: {e.ref}
              </button>
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              {e.argument.slice(0, 160)}…
            </p>
          </div>
        ))}
      {tab === 'ledger' && (
        <div>
          <p className="ui muted">Each mechanic in the game, the philosophical entries it rests on, and where it is implemented in the source code.</p>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Mechanic</th>
                <th>Grounding</th>
                <th>Implementation</th>
              </tr>
            </thead>
            <tbody>
              {LEDGER.map((l) => (
                <tr key={l.mechanic}>
                  <td>{l.mechanic}</td>
                  <td>
                    {l.entries.map((x) => (
                      <div key={x}>
                        {COMPANION_INDEX[x].thinker}, {COMPANION_INDEX[x].ref}
                      </div>
                    ))}
                  </td>
                  <td>
                    <code>{l.where}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'about' && (
        <div className="entry">
          <p>Quotations come from named public-domain translations: Jowett’s Plato, Marriott’s Machiavelli, the 1651 text of Leviathan, and the 1690 text of the Second Treatise.</p>
          <p>
            <span className="verify">Each quotation is marked “verify”</span> because it could not be checked against the course’s assigned editions while the game was being made. Translations differ in wording and line references. Where the exact wording was uncertain, the entry gives a clearly labelled paraphrase.
          </p>
          <p>No historical author is given invented dialogue. Every character in the game is fictional.</p>
          <p className="muted">Numbers in the simulation are the bookkeeping of a thought experiment, not measurements of real political behaviour. Legitimacy is never scored.</p>
        </div>
      )}
    </Drawer>
  )
}

function Entry({ e }: { e: (typeof COMPANION)[number] }) {
  return (
    <article className="entry">
      <div className="smallcaps" style={{ color: 'var(--gold)' }}>
        {e.thinker}
      </div>
      <h3>{e.work}</h3>
      <div className="ref">{e.ref}</div>
      {e.quotes.map((q, k) => (
        <blockquote className="q" key={k}>
          “{q.text}”
          <cite>
            {q.source}
            {q.verify && <span className="verify"> · verify against course edition</span>}
          </cite>
        </blockquote>
      ))}
      {e.paraphrase && (
        <p className="italic" style={{ borderLeft: '2px dashed var(--rule)', paddingLeft: 14 }}>
          {e.paraphrase}
        </p>
      )}
      <dl>
        <dt>The argument</dt>
        <dd>{e.argument}</dd>
        <dt>How the game translates it</dt>
        <dd>{e.mechanic}</dd>
        <dt>Original position vs. our interpretation</dt>
        <dd>{e.distinction}</dd>
      </dl>
    </article>
  )
}

export function ChronicleDrawer({ s, onClose, citizen }: { s: GameState; onClose: () => void; citizen: boolean }) {
  if (citizen) {
    // The public chronicle: what was decided, and what people said about it.
    // No consequence texts, events, inquiries or ledger values, since those belong to the founder's privileged view.
    const rows = s.log.filter((l) => l.kind === 'decision' && DECISION_INDEX[l.id])
    return (
      <Drawer title="The Public Chronicle" onClose={onClose}>
        <p className="ui muted">What any citizen can learn of the city’s history: the public acts of government and what people said about them. The founder’s ledger, inquiries and private accounts are not part of it.</p>
        {rows.map((l, k) => {
          const d = DECISION_INDEX[l.id]
          const o = findOption(l.id, s.choices[l.id] ?? '')
          return (
            <div className="chron-item" key={k}>
              <div className="yr">Year {l.year}</div>
              <div>
                <h4>
                  {d.title}
                  {o ? `: ${o.label}` : ''}
                </h4>
                <div className="muted italic" style={{ fontSize: 15 }}>
                  {o ? o.publicReading(s) : 'The districts remember the winter differently.'}
                </div>
              </div>
            </div>
          )
        })}
      </Drawer>
    )
  }
  return (
    <Drawer title="The Chronicle" onClose={onClose}>
      {s.log.map((l, k) => (
        <div className="chron-item" key={k}>
          <div className="yr">Year {l.year}</div>
          <div>
            <h4>{l.title}</h4>
            <div className="muted" style={{ fontSize: 15 }}>
              {l.text}
            </div>
          </div>
        </div>
      ))}
    </Drawer>
  )
}
