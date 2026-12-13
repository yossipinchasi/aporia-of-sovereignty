/** Top level: title over a living city, opening, naming, demonstration, laboratory, the game itself. */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { STRATEGIES, newGame, playStrategy } from '../sim/engine'
import { REALITY_LABEL, beginCitizen } from '../sim/citizen'
import { clearSave, load, save } from '../sim/save'
import type { GameState, RealityId } from '../sim/types'
import TextEdition from '../ui/TextEdition'
import { sound } from './audio'
import { Laboratory } from './Lab'
import { Play } from './Play'
import { Crowd } from './Scene'
import { World } from './World'
import { emptyProgress } from './quests'

type Screen = 'title' | 'opening' | 'naming' | 'demo' | 'lab' | 'credits' | 'game' | 'text'

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function resetWorldProgress() {
  localStorage.setItem('aporia:world:v1', JSON.stringify(emptyProgress()))
}

/* ---------- the title backdrop: a city seen from the sea, slowly circling ---------- */

function Orbit({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()
  useFrame(({ clock }) => {
    const t = reduced ? 0.6 : clock.elapsedTime * 0.03 + 0.6
    const r = 120
    camera.position.set(Math.sin(t) * r + 10, 46, Math.cos(t) * r * 0.8 + 10)
    camera.lookAt(5, 0, 0)
  })
  return null
}

function Backdrop({ reduced }: { reduced: boolean }) {
  const s = useMemo(() => playStrategy('Aletheia', 7, STRATEGIES[2]), [])
  const focus = useMemo(() => ({ current: new THREE.Vector3(0, 0, 0) }), [])
  return (
    <div className="g-backdrop" aria-hidden>
      <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 38, near: 1, far: 1200 }} onCreated={({ gl }) => (gl.toneMapping = THREE.ACESFilmicToneMapping)}>
        <Suspense fallback={null}>
          <World s={s} sky={{ tod: 0.36, winter: false }} still={reduced} focus={focus} />
          <Crowd count={22} guards={0} still={reduced} seed={4} />
          <Orbit reduced={reduced} />
        </Suspense>
      </Canvas>
    </div>
  )
}

/* ---------- screens ---------- */

function Title({ canContinue, onNew, onContinue, onDemo, onLab, onText, onCredits }: { canContinue: boolean; onNew: () => void; onContinue: () => void; onDemo: () => void; onLab: () => void; onText: () => void; onCredits: () => void }) {
  return (
    <div className="g-title">
      <div className="g-title-in">
        <div className="g-eyebrow">A philosophical strategy game</div>
        <h1>The Aporia of Sovereignty</h1>
        <div className="g-subtitle">Who judges the judge?</div>
        <nav className="g-menu">
          {canContinue && (
            <button className="g-btn seal" onClick={onContinue} autoFocus>
              Continue
            </button>
          )}
          <button className={`g-btn ${canContinue ? '' : 'seal'}`} onClick={onNew} autoFocus={!canContinue}>
            New game
          </button>
          <button className="g-btn" onClick={onDemo}>
            Demonstration
          </button>
          <button className="g-btn" onClick={onLab}>
            Laboratory
          </button>
          <button className="g-btn ghost" onClick={onText}>
            Text edition
          </button>
          <button className="g-btn ghost" onClick={onCredits}>
            About
          </button>
        </nav>
        <p className="g-credit">Yossi Pinchasi · Contemporary Civilization, Columbia University</p>
      </div>
    </div>
  )
}

function Opening({ onDone, reduced }: { onDone: () => void; reduced: boolean }) {
  const lines = ['Before there were laws, there were judgments.', 'Before there was government, there was disagreement.', 'A civilization is waiting to be founded.']
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n > lines.length) return
    const t = window.setTimeout(() => setN((x) => x + 1), reduced ? 600 : 2600)
    return () => window.clearTimeout(t)
  }, [n, reduced, lines.length])
  useEffect(() => {
    if (n > lines.length) onDone()
  }, [n, lines.length, onDone])
  useEffect(() => {
    const h = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && onDone()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onDone])
  return (
    <div className="g-opening" onClick={onDone}>
      {lines.map((l, k) => (
        <p key={k} className={k < n ? 'in' : ''}>
          {l}
        </p>
      ))}
      <button className="g-skip" onClick={onDone}>
        Skip
      </button>
    </div>
  )
}

function Naming({ onStart, onBack }: { onStart: (n: string) => void; onBack: () => void }) {
  const [name, setName] = useState('Aletheia')
  return (
    <div className="g-title">
      <form
        className="g-title-in g-naming"
        onSubmit={(e) => {
          e.preventDefault()
          onStart(name)
        }}
      >
        <div className="g-eyebrow">The survivors of the drowned river-towns have asked you to found a city</div>
        <label htmlFor="city">What will your city be called?</label>
        <input id="city" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoFocus />
        <div className="g-menu row">
          <button className="g-btn seal" type="submit">
            Found the city
          </button>
          <button className="g-btn ghost" type="button" onClick={onBack}>
            Back
          </button>
        </div>
      </form>
    </div>
  )
}

function Demo({ onPlay, onBack }: { onPlay: (id: string, r: RealityId | null) => void; onBack: () => void }) {
  const [r, setR] = useState<RealityId | ''>('')
  return (
    <div className="g-title">
      <div className="g-title-in wide">
        <div className="g-eyebrow">For a presentation · about eight minutes</div>
        <h2>Demonstration</h2>
        <p className="g-sub">Each preset founds a civilization through the ordinary engine, then drops you into the citizen’s street. Optionally fix the reality behind the Edict.</p>
        <label className="g-inline">
          The facts
          <select value={r} onChange={(e) => setR(e.target.value as RealityId | '')}>
            <option value="">Drawn by the simulation, as in a real game</option>
            {(Object.keys(REALITY_LABEL) as RealityId[]).map((k) => (
              <option key={k} value={k}>
                {REALITY_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <div className="g-demo-list">
          {STRATEGIES.map((s) => (
            <button key={s.id} className="g-demo" onClick={() => onPlay(s.id, r || null)}>
              <b>{s.label}</b>
              <span>{s.description}</span>
            </button>
          ))}
        </div>
        <button className="g-btn ghost" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  )
}

function About({ onBack }: { onBack: () => void }) {
  return (
    <div className="g-title">
      <div className="g-title-in wide about">
        <h2>About</h2>
        <p>
          <i>The Aporia of Sovereignty</i> accompanies the essay <i>Who Judges the Judge?</i>, written by Yossi Pinchasi for Contemporary Civilization at Columbia University, on Plato, Machiavelli, Hobbes and Locke.
        </p>
        <p>
          You found a city as Plato, Machiavelli, Hobbes and Locke each might have asked you to, and then you live in it as an ordinary citizen who must judge its government with only the schools, records, courts and remedies you built. The game never scores legitimacy.
        </p>
        <p>
          Quotations are from public-domain translations (Jowett’s <i>Republic</i>, Marriott’s <i>Prince</i>, the 1651 <i>Leviathan</i>, Locke’s <i>Second Treatise</i>), checked word for word against the Project Gutenberg texts, but not against the course editions. The companion (C) marks each one. Characters, places and events are fictional.
        </p>
        <p>World, characters, sound and music are original, made in code for this game. No external assets or AI services are used.</p>
        <button className="g-btn" onClick={onBack} autoFocus>
          Back
        </button>
      </div>
    </div>
  )
}

/* ---------- the app ---------- */

export default function GameApp() {
  const [screen, setScreen] = useState<Screen>(() => (new URLSearchParams(location.search).get('edition') === 'text' ? 'text' : 'title'))
  const [game, setGame] = useState<GameState | null>(null)
  const [saved, setSaved] = useState<GameState | null>(() => load())
  const [reduced, setReduced] = useState<boolean>(() => prefersReduced() || localStorage.getItem('aporia:reduced') === '1')
  useEffect(() => {
    document.documentElement.classList.toggle('reduced', reduced)
    localStorage.setItem('aporia:reduced', reduced ? '1' : '0')
  }, [reduced])

  const set = useCallback((f: (s: GameState) => GameState) => {
    setGame((g) => {
      if (!g) return g
      const n = f(g)
      if (n !== g) save(n)
      return n
    })
  }, [])

  const begin = () => sound.start()

  const start = (name: string) => {
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0
    const g = newGame(name, seed)
    resetWorldProgress()
    save(g)
    setGame(g)
    setScreen('game')
    sound.bell(1)
  }
  const demo = (id: string, reality: RealityId | null) => {
    const strat = STRATEGIES.find((s) => s.id === id)!
    let g = playStrategy('Aletheia', 1789 + STRATEGIES.indexOf(strat), strat)
    if (reality) g = beginCitizen({ ...g, forcedReality: reality, citizen: null })
    resetWorldProgress()
    save(g)
    setGame(g)
    setScreen('game')
  }
  const toTitle = () => {
    setSaved(load())
    setGame(null)
    setScreen('title')
  }

  if (screen === 'text')
    return (
      <>
        <TextEdition />
        <button
          className="g-edition-switch"
          onClick={() => {
            history.replaceState(null, '', location.pathname)
            toTitle()
          }}
        >
          Game edition
        </button>
      </>
    )
  if (screen === 'game' && game)
    return (
      <Play
        key={game.seed}
        s={game}
        set={set}
        reduced={reduced}
        setReduced={setReduced}
        onTitle={() => {
          if (game.phase === 'portrait') clearSave()
          toTitle()
        }}
        onReplay={() => {
          clearSave()
          setGame(null)
          setScreen('naming')
        }}
      />
    )
  if (screen === 'lab') return <Laboratory onBack={() => setScreen('title')} />
  return (
    <div className="g-front" onPointerDown={begin} onKeyDown={begin}>
      <Backdrop reduced={reduced} />
      {screen === 'title' && (
        <Title
          canContinue={!!saved && saved.phase !== 'portrait'}
          onContinue={() => {
            setGame(saved)
            setScreen('game')
          }}
          onNew={() => setScreen('opening')}
          onDemo={() => setScreen('demo')}
          onLab={() => setScreen('lab')}
          onText={() => setScreen('text')}
          onCredits={() => setScreen('credits')}
        />
      )}
      {screen === 'opening' && <Opening reduced={reduced} onDone={() => setScreen('naming')} />}
      {screen === 'naming' && <Naming onStart={start} onBack={() => setScreen('title')} />}
      {screen === 'demo' && <Demo onPlay={demo} onBack={() => setScreen('title')} />}
      {screen === 'credits' && <About onBack={() => setScreen('title')} />}
    </div>
  )
}
