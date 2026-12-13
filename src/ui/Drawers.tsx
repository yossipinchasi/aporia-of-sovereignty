import { useEffect, useRef, useState } from 'react'
import { COMPANION, COMPANION_INDEX, EDITIONS, LEDGER, verificationNote } from '../content/companion'
import type { CompanionEntry } from '../content/companion'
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
          <p>Every quotation is taken word for word from a public-domain Project Gutenberg text, and an automated test fails if any quotation cannot be found in it. An ellipsis (…) marks an omission. Spelling follows the Gutenberg file, including the 1651 spelling of Leviathan.</p>
          <ul className="ui" style={{ paddingLeft: 18 }}>
            {EDITIONS.map((ed) => (
              <li key={ed.ebook}>
                {ed.label} (Project Gutenberg eBook #{ed.ebook}). <span className="muted">{ed.note}</span>
              </li>
            ))}
          </ul>
          <p>
            <span className="verify">These are not the course’s assigned editions,</span> which were not available while the game was being made. Translations differ in wording, and editions differ in line and section references, so each quotation should still be checked against the assigned text before it is cited. Summaries are labelled as summaries.
          </p>
          <p>No historical author is given invented dialogue. Every character in the game is fictional.</p>
          <p className="muted">Numbers in the simulation are the bookkeeping of a thought experiment, not measurements of real political behaviour. Legitimacy is never scored.</p>
        </div>
      )}
    </Drawer>
  )
}

const STAGE_LABEL: Record<NonNullable<CompanionEntry['stage']>, string> = {
  formation: 'Formation of judgment',
  perception: 'Perception of authority',
  authorization: 'Authorization of judgment',
  evaluation: 'Evaluation of authority',
  all: 'Formation → perception → authorization → evaluation',
}

function Entry({ e }: { e: CompanionEntry }) {
  return (
    <article className="entry">
      <div className="smallcaps" style={{ color: 'var(--gold)' }}>
        {e.thinker}
        {e.stage && <span className="muted"> · {STAGE_LABEL[e.stage]}</span>}
      </div>
      <h3>{e.work}</h3>
      <div className="ref">{e.ref}</div>
      {e.quotes.map((q, k) => (
        <blockquote className="q" key={k}>
          “{q.text}”
          <cite>
            {q.source}
            <span className={q.verify ? 'verify' : undefined}> · {verificationNote(q)}</span>
          </cite>
        </blockquote>
      ))}
      {e.paraphrase && (
        <p className="italic" style={{ borderLeft: '2px dashed var(--rule)', paddingLeft: 14 }}>
          {e.paraphrase}
        </p>
      )}
      <dl>
        {e.closeReading && (
          <>
            <dt>Close reading</dt>
            <dd>{e.closeReading}</dd>
          </>
        )}
        <dt>The argument</dt>
        <dd>{e.argument}</dd>
        {e.competing && e.competing.length > 0 && (
          <>
            <dt>Competing interpretations</dt>
            <dd>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {e.competing.map((c, k) => (
                  <li key={k}>{c}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
        <dt>How the game translates it</dt>
        <dd>{e.mechanic}</dd>
        <dt>Original position vs. our interpretation</dt>
        <dd>{e.distinction}</dd>
        {e.objection && (
          <>
            <dt>The strongest objection</dt>
            <dd>{e.objection}</dd>
          </>
        )}
        {e.synthesis && (
          <>
            <dt>Place in the argument</dt>
            <dd>{e.synthesis}</dd>
          </>
        )}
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
