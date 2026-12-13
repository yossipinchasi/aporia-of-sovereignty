import { useCallback, useEffect, useState } from 'react'
import { STRATEGIES, currentDecision, newGame, playStrategy } from '../sim/engine'
import { beginCitizen } from '../sim/citizen'
import { clearSave, load, save } from '../sim/save'
import type { GameState, RealityId } from '../sim/types'
import { CitizenScreen } from './Citizen'
import { ChronicleDrawer, CompanionDrawer } from './Drawers'
import { FounderView } from './Founder'
import { Portrait } from './Portrait'
import { Revelation } from './Revelation'
import { Reversal } from './Reversal'
import { Credits, DemoScreen, Naming, Opening, TitleScreen } from './Title'

type Screen = 'title' | 'opening' | 'naming' | 'demo' | 'credits' | 'game'

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [game, setGame] = useState<GameState | null>(null)
  const [saved, setSaved] = useState<GameState | null>(() => load())
  const [companion, setCompanion] = useState<string | null | false>(false)
  const [chronicle, setChronicle] = useState(false)
  const [reduced, setReduced] = useState<boolean>(() => prefersReduced() || localStorage.getItem('aporia:reduced') === '1')

  const set = useCallback((f: (s: GameState) => GameState) => {
    setGame((g) => {
      if (!g) return g
      const n = f(g)
      if (n !== g) save(n)
      return n
    })
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('reduced', reduced)
    localStorage.setItem('aporia:reduced', reduced ? '1' : '0')
  }, [reduced])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (screen !== 'game' || !game) return
      if (e.key === 'c' || e.key === 'C') setCompanion((c) => (c === false ? (game.phase === 'founder' ? (currentDecision(game)?.companion ?? null) : 'synthesis') : false))
      if (e.key === 'h' || e.key === 'H') setChronicle((c) => !c)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [screen, game])

  const start = (name: string) => {
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0
    const g = newGame(name, seed)
    save(g)
    setGame(g)
    setScreen('game')
  }

  const demo = (id: string, reality: RealityId | null, name: string) => {
    const strat = STRATEGIES.find((s) => s.id === id)!
    let g = playStrategy(name, 1789 + STRATEGIES.indexOf(strat), strat)
    if (reality) g = beginCitizen({ ...g, forcedReality: reality, citizen: null })
    save(g)
    setGame(g)
    setScreen('game')
  }

  const toTitle = () => {
    setSaved(load())
    setScreen('title')
    setGame(null)
  }

  if (screen === 'title')
    return (
      <TitleScreen
        canContinue={!!saved}
        onContinue={() => {
          setGame(saved)
          setScreen('game')
        }}
        onNew={() => setScreen('opening')}
        onDemo={() => setScreen('demo')}
        onCredits={() => setScreen('credits')}
      />
    )
  if (screen === 'opening') return <Opening reduced={reduced} onDone={() => setScreen('naming')} />
  if (screen === 'naming') return <Naming onStart={start} />
  if (screen === 'demo') return <DemoScreen onPlay={demo} onBack={() => setScreen('title')} />
  if (screen === 'credits') return <Credits onBack={() => setScreen('title')} />
  if (!game) return null

  if (game.phase === 'reversal') return <Reversal s={game} set={set} reduced={reduced} />
  if (game.phase === 'revelation') return <Revelation s={game} set={set} />
  if (game.phase === 'portrait')
    return (
      <Portrait
        s={game}
        onReplay={() => {
          clearSave()
          setGame(null)
          setScreen('naming')
        }}
        onTitle={() => {
          clearSave()
          toTitle()
        }}
      />
    )

  const founder = game.phase === 'founder'
  return (
    <div className={`frame ${founder ? 'founder' : 'citizen'}`}>
      <header className="topbar">
        <div>
          <div className="civ">{game.name}</div>
          <div className="meta">{founder ? `The Founder · Year ${game.year}` : `A Citizen · Year ${game.year}`}</div>
        </div>
        <div className="spacer" />
        <button className="tb" onClick={() => setChronicle(true)}>
          {founder ? 'Chronicle' : 'Public chronicle'}
          <kbd>H</kbd>
        </button>
        <button className="tb" onClick={() => setCompanion(founder ? (currentDecision(game)?.companion ?? null) : 'synthesis')}>
          Companion<kbd>C</kbd>
        </button>
        <button className="tb" onClick={() => setReduced(!reduced)} aria-pressed={reduced}>
          {reduced ? 'Motion off' : 'Motion on'}
        </button>
        <button className="tb" onClick={toTitle} title="Your progress is saved automatically">
          Save & exit
        </button>
      </header>
      {founder ? <FounderView s={game} set={set} openCompanion={(id) => setCompanion(id)} /> : <CitizenScreen s={game} set={set} />}
      {companion !== false && <CompanionDrawer initial={companion} onClose={() => setCompanion(false)} />}
      {chronicle && <ChronicleDrawer s={game} citizen={!founder} onClose={() => setChronicle(false)} />}
    </div>
  )
}
