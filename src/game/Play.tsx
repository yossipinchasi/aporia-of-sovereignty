/**
 * A game in progress: the 3D world, the HUD and whatever panel is open,
 * all driven by the simulation state.
 */
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { ACTS, DECISION_INDEX } from '../content/acts'
import { currentAct, currentDecision, endInterlude, inquire, proceed } from '../sim/engine'
import { ACTIONS, PERSONA, actionStatus, takeAction, traces } from '../sim/citizen'
import type { GameState, Pillar } from '../sim/types'
import { CompanionDrawer, ChronicleDrawer } from '../ui/Drawers'
import { Portrait } from '../ui/Portrait'
import { Revelation } from '../ui/Revelation'
import { sound } from './audio'
import { Halo } from './art'
import { Minimap, ObjectivePanel, Prompt, TouchStick } from './Hud'
import { attachKeyboard, input } from './input'
import { PLACES, buildWalk, findPath, isBlocked, nearestFree, placeName, walkSig, type V2 } from './layout'
import { ACTION_KEEPERS, CITIZEN_LOOK, FOUNDER_LOOK, counselKey, emptyProgress, scene, type WorldProgress } from './quests'
import { CameraRig, Crowd, ItemFigure, NpcFigure, Player, PointerControls, Proximity, makeLive, type Live } from './Scene'
import { World, type Sky } from './World'
import { LabelLayer, LabelProjector, type Label } from './labels'
import { Decree, Dialogue, EdictDoc, Finals, Findings, FirstJudgment, Governance, Journal, Pause, ReversalCine, WinterPanel, YearsPass, consequenceLines, type Line } from './ui'

type Set = (f: (s: GameState) => GameState) => void

type Overlay =
  | { k: 'dialogue'; lines: Line[]; after?: () => void }
  | { k: 'decree' }
  | { k: 'winter' }
  | { k: 'journal' }
  | { k: 'pause' }
  | { k: 'companion'; id: string | null }
  | { k: 'chronicle' }
  | { k: 'edict' }
  | { k: 'first' }
  | { k: 'finals' }
  | { k: 'findings'; ids: string[] }
  | { k: 'years' }
  | { k: 'reversal' }
  | null

const PROGRESS_KEY = 'aporia:world:v1'
const loadProgress = (): WorldProgress => {
  try {
    return { ...emptyProgress(), ...JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') }
  } catch {
    return emptyProgress()
  }
}

function spawnFor(s: GameState): V2 {
  if (s.phase === 'founder') return [0, 6]
  return [-26, 37.5]
}

export function Play({ s, set, onTitle, onReplay, reduced, setReduced }: { s: GameState; set: Set; onTitle: () => void; onReplay: () => void; reduced: boolean; setReduced: (v: boolean) => void }) {
  const [lowGfx, setLowGfx] = useState(false)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [gov, setGov] = useState(false)
  const [near, setNear] = useState<string | null>(null)
  const [hoverPillar, setHoverPillar] = useState<Pillar | null>(null)
  const [progress, setProgress] = useState<WorldProgress>(loadProgress)
  const [tour, setTour] = useState<{ i: number; stops: { place: string; title: string; text: string }[] } | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const live = useRef<Live>(makeLive(spawnFor(s)))
  const focus = useRef<THREE.Vector3>(live.current.pos)

  useEffect(() => localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)), [progress])
  useEffect(() => attachKeyboard(), [])

  /* ---------- the walkable world follows the city's growth ---------- */
  const sig = walkSig(s)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const walk = useMemo(() => buildWalk(s), [sig])
  useEffect(() => {
    const L = live.current
    const [x, z] = nearestFree(walk, L.pos.x, L.pos.z)
    L.pos.x = x
    L.pos.z = z
  }, [walk])

  const sc = useMemo(() => {
    // keep everyone and everything on walkable ground, and apart from each other
    const raw = scene(s, progress)
    const taken: V2[] = []
    const place = (p: V2): V2 => {
      let q = nearestFree(walk, p[0], p[1])
      for (let k = 0; k < 12 && taken.some((t) => Math.hypot(t[0] - q[0], t[1] - q[1]) < 1.6); k++) q = nearestFree(walk, q[0] + Math.cos(k) * 1.8, q[1] + Math.sin(k) * 1.8)
      taken.push(q)
      return q
    }
    return { ...raw, npcs: raw.npcs.map((n) => ({ ...n, pos: place(n.pos) })), items: raw.items.map((i) => ({ ...i, pos: place(i.pos) })) }
  }, [s, progress, walk])

  /* ---------- time of day and season ---------- */
  const sky: Sky = useMemo(() => {
    if (s.phase === 'founder') {
      const act = s.founder.act
      const winter = act === 2 && s.founder.step === 0 && s.founder.stage !== 'allocate' && s.founder.stage !== 'interlude'
      return { tod: [0.33, 0.44, 0.4, 0.63][act] ?? 0.4, winter }
    }
    if (s.phase === 'citizen' && s.citizen) {
      const spent = s.citizen.attentionMax - s.citizen.attention
      return { tod: 0.3 + (0.4 * spent) / s.citizen.attentionMax, winter: false }
    }
    if (s.phase === 'reversal') return { tod: 0.29, winter: false }
    return { tod: 0.71, winter: false }
  }, [s.phase, s.founder.act, s.founder.step, s.founder.stage, s.citizen])

  /* ---------- sound beds ---------- */
  useEffect(() => {
    sound.setBed(sky.winter ? 'winter' : sky.tod > 0.68 ? 'night' : 'city')
  }, [sky.winter, sky.tod])

  /* ---------- camera modes ---------- */
  const cine = useCallback((placeId: string | null, dist = 34, pitch = 0.55) => {
    const c = live.current.cam
    if (!placeId) {
      c.mode = 'follow'
      return
    }
    const p = PLACES[placeId]
    c.mode = 'cinematic'
    c.cineTarget = new THREE.Vector3(p.focus[0], 2, p.focus[1])
    c.cineDist = dist
    c.cinePitch = pitch
    c.cineSpin = 0.06
  }, [])
  useEffect(() => {
    if (!tour) live.current.cam.mode = gov ? 'governance' : live.current.cam.mode === 'governance' ? 'follow' : live.current.cam.mode
  }, [gov, tour])

  /* ---------- phase-driven sequences ---------- */
  const lastStage = useRef<string>('')
  useEffect(() => {
    const key = `${s.phase}|${s.founder.act}|${s.founder.step}|${s.founder.stage}`
    if (key === lastStage.current) return
    const prev = lastStage.current
    lastStage.current = key
    if (s.phase === 'founder') {
      const st = s.founder.stage
      if (st === 'consequence') {
        const d = currentDecision(s)
        const place = d ? (d.focus in PLACES ? d.focus : 'hall') : 'hall'
        if (d?.kind !== 'dilemma') cine(place)
        else return // the winter panel shows its own ending, then we continue
        setOverlay({
          k: 'dialogue',
          lines: consequenceLines(s),
          after: () => {
            cine(null)
            set(proceed)
          },
        })
      } else if (st === 'allocate') {
        setGov(true)
        setBanner('The act closes. Fund the institutions before a generation passes.')
      } else if (st === 'interlude') {
        setGov(false)
        setOverlay({ k: 'years' })
        const c = live.current.cam
        c.mode = 'cinematic'
        c.cineTarget = new THREE.Vector3(-5, 0, 0)
        c.cineDist = 110
        c.cinePitch = 0.75
        c.cineSpin = 0.12
      } else if (st === 'counsel' && s.founder.step === 0 && prev.includes('interlude')) {
        // a new act begins in the square
        live.current.pos.set(0, 0, 6)
        live.current.cam.mode = 'follow'
        const a = currentAct(s)
        setBanner(`Act ${a.numeral} · ${a.title} · Year ${s.year}\n“${a.epigraph}”\n${a.epiSource}`)
        sound.bell(1)
      }
    }
    if (s.phase === 'reversal' && !prev.startsWith('reversal')) {
      setGov(false)
      setOverlay({ k: 'reversal' })
      const c = live.current.cam
      c.mode = 'cinematic'
      c.cineTarget = new THREE.Vector3(-5, 0, 10)
      c.cineDist = 130
      c.cinePitch = 0.9
      c.cineSpin = 0.2
    }
    if (s.phase === 'revelation' && !prev.startsWith('revelation')) startTour()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s])

  // first arrival in a fresh game
  useEffect(() => {
    if (s.phase === 'founder' && s.founder.act === 0 && s.founder.step === 0 && s.founder.stage === 'counsel' && !progress.heard.length) {
      setBanner(`Act I · The Founding · ${s.name}, Year 1\n“${ACTS[0].epigraph}”\n${ACTS[0].epiSource}`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (!banner) return
    const t = window.setTimeout(() => setBanner(null), banner?.includes('\n') ? 7200 : 5200)
    return () => window.clearTimeout(t)
  }, [banner])

  /* ---------- the revelation tour ---------- */
  const startTour = () => {
    const ts = traces(s)
    const seen = new Set<string>()
    const stops: { place: string; title: string; text: string }[] = []
    for (const t of ts) {
      if (seen.has(t.cause)) continue
      seen.add(t.cause)
      const place = t.actionId && ACTION_KEEPERS[t.actionId] ? ACTION_KEEPERS[t.actionId].place : (DECISION_INDEX[t.cause]?.focus ?? 'hall')
      stops.push({ place: place in PLACES ? place : 'hall', title: t.founding, text: t.citizen })
      if (stops.length >= 7) break
    }
    setOverlay(null)
    setTour({ i: 0, stops })
  }
  useEffect(() => {
    if (!tour) return
    const st = tour.stops[tour.i]
    if (st) {
      cine(st.place, 30, 0.5)
      sound.chime(true)
    }
  }, [tour, cine])
  const tourNext = () => setTour((t) => (t && t.i < t.stops.length ? { ...t, i: t.i + 1 } : t))

  /* ---------- freeze the player while a panel is open ---------- */
  const modal = !!overlay || gov || !!tour || s.phase === 'revelation' || s.phase === 'portrait'
  useEffect(() => {
    live.current.frozen = modal
    input.enabled = !modal
    if (modal) input.keys.clear()
  }, [modal])

  /* ---------- interaction ---------- */
  const say = (lines: Line[], after?: () => void) => {
    sound.paper()
    setOverlay({ k: 'dialogue', lines, after })
  }

  const interact = useCallback(
    (id: string) => {
      if (overlay || gov) return
      const npc = sc.npcs.find((n) => n.id === id)
      const item = sc.items.find((i) => i.id === id)
      if (s.phase === 'founder') {
        const d = currentDecision(s)
        if (npc && d && npc.interact) {
          const c = d.counsel.find((x) => counselKey(d, x.who) === npc.interact)
          if (!c) return
          say([{ who: npc.name, role: npc.role, text: c.text(s) }], () => setProgress((p) => (p.heard.includes(npc.interact!) ? p : { ...p, heard: [...p.heard, npc.interact!] })))
          return
        }
        if (item?.kind === 'inquiry' && d) {
          const q = d.inquiries.find((x) => x.id === item.payload)
          if (!q) return
          const text = q.reveal(s)
          set((x) => inquire(x, q.id))
          say([{ who: q.label, role: 'What you find', text, kind: 'finding' }])
          return
        }
        if (item?.kind === 'decree' || item?.kind === 'winter') {
          const allHeard = d ? d.counsel.every((c) => progress.heard.includes(counselKey(d, c.who))) : false
          if (!allHeard) {
            say([{ who: 'Your clerk', role: 'The founder’s household', text: 'The people who came to advise you are still waiting to be heard. Speak with each of them first; they are marked above their heads.', kind: 'narration' }])
            return
          }
          setOverlay({ k: item.kind === 'winter' ? 'winter' : 'decree' })
          return
        }
      }
      if (s.phase === 'reversal') {
        if (item?.kind === 'notice') {
          sound.paper()
          setOverlay({ k: 'edict' })
          return
        }
        if (npc) {
          say([{ who: 'Bettany Pell', role: 'Your aunt', text: '“They took Hal before dawn. Forty stewards, they say. There’s a notice on the board. Read it, Ione. You read better than any of us.”' }])
          return
        }
      }
      if (s.phase === 'citizen' && s.citizen) {
        if (item?.kind === 'decide') {
          setOverlay({ k: 'finals' })
          return
        }
        const actionId = npc?.interact?.startsWith('action:') ? npc.interact.slice(7) : item?.kind === 'action' ? item.payload : null
        if (!actionId) return
        const def = ACTIONS.find((a) => a.id === actionId)!
        const st = actionStatus(s, actionId)
        const who = npc?.name ?? 'The reading room'
        const role = npc?.role
        if (s.citizen.taken.includes(actionId) && actionId !== 'compare') {
          say([{ who, role, text: 'You have already learned what you can here. Your notes are in your journal.', kind: 'narration' }])
          return
        }
        if (!st.available) {
          sound.thud()
          set((x) => takeAction(x, actionId))
          say([{ who, role, text: st.reason ?? 'Not possible.', kind: 'closed' }])
          return
        }
        if (s.citizen.attention < def.cost) {
          say([{ who: 'Ione', role: 'You', text: `There is not enough time left for this. It would take ${def.cost} days.`, kind: 'narration' }])
          return
        }
        const before = new Set(s.citizen.evidence.map((e) => e.id))
        const next = takeAction(s, actionId)
        const ids = next.citizen!.evidence.filter((e) => !before.has(e.id)).map((e) => e.id)
        set(() => next)
        const intro = st.note ? `${def.label}. ${st.note}` : `${def.label}.`
        sound.paper()
        setOverlay({
          k: 'dialogue',
          lines: [{ who: 'Ione', role: `${def.cost} day${def.cost > 1 ? 's' : ''} spent`, text: intro, kind: 'narration' }],
          after: () => setOverlay(ids.length ? { k: 'findings', ids } : null),
        })
        setProgress((p) => (p.visited.includes(actionId) ? p : { ...p, visited: [...p.visited, actionId] }))
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overlay, gov, sc, s, progress],
  )

  /* ---------- keys ---------- */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (tour) {
        if (k === 'e' || k === 'enter' || k === ' ') {
          e.preventDefault()
          tourNext()
        }
        return
      }
      if (s.phase === 'revelation' || s.phase === 'portrait') return
      if (k === 'escape' && !overlay && !gov) {
        setOverlay({ k: 'pause' })
        return
      }
      if (overlay) {
        if (overlay.k === 'companion' && (k === 'c' || k === 'escape')) setOverlay(null)
        if (overlay.k === 'chronicle' && (k === 'h' || k === 'escape')) setOverlay(null)
        if (overlay.k === 'journal' && k === 'j') setOverlay(null)
        return
      }
      const nowNear = live.current.near
      if (k === 'e' && nowNear && !gov) {
        e.preventDefault()
        interact(nowNear)
      }
      if (k === 'g') {
        if (s.phase === 'founder') {
          if (s.founder.stage !== 'allocate') setGov((g) => !g)
        } else setBanner('The governance view belonged to the founder. You are a citizen now.')
      }
      if (k === 'j') {
        if (s.phase === 'citizen') setOverlay({ k: 'journal' })
        else if (s.phase === 'founder') setBanner('The journal opens in the citizen’s time. As founder, press G for the governance view.')
      }
      if (k === 'c') setOverlay({ k: 'companion', id: s.phase === 'founder' ? (currentDecision(s)?.companion ?? null) : 'synthesis' })
      if (k === 'h') setOverlay({ k: 'chronicle' })
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, overlay, gov, s, tour, interact])

  /* ---------- automatic travel (accessibility) ---------- */
  const travelTo = (pos: V2, pending: string | null) => {
    const L = live.current
    const path = findPath(walk, [L.pos.x, L.pos.z], nearestFree(walk, pos[0], pos[1]))
    if (path) {
      L.path = path
      L.pending = pending
    }
  }

  /* ---------- a small hook for automated play-testing ---------- */
  useEffect(() => {
    ;(window as unknown as { __aporia?: unknown }).__aporia = {
      teleport: (x: number, z: number) => {
        // stand just beside the target, on free ground, where it is the nearest thing
        const others = [...sc.npcs, ...sc.items].map((t) => t.pos).filter((p) => p[0] !== x || p[1] !== z)
        let best: [number, number] | null = null
        let bestGap = -1
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2
          const px = x + Math.cos(a) * 1.0
          const pz = z + Math.sin(a) * 1.0
          if (isBlocked(walk, px, pz)) continue
          const gap = Math.min(99, ...others.map((o) => Math.hypot(o[0] - px, o[1] - pz)))
          if (gap > bestGap) {
            bestGap = gap
            best = [px, pz]
          }
        }
        if (best) {
          live.current.pos.set(best[0], 0, best[1])
          live.current.path = null
          return
        }
        const [fx, fz] = nearestFree(walk, x, z)
        live.current.pos.set(fx, 0, fz)
      },
      scene: () => sc,
      phase: () => s.phase,
      stage: () => s.founder.stage,
      near: () => live.current.near,
      pos: () => [live.current.pos.x, live.current.pos.z],
    }
  }, [walk, sc, s])

  /* ---------- derived HUD data ---------- */
  const targets = useMemo(
    () => [...sc.npcs.filter((n) => n.interact).map((n) => ({ id: n.id, pos: n.pos, r: 2.8 })), ...sc.items.map((i) => ({ id: i.id, pos: i.pos, r: i.r }))],
    [sc],
  )
  const promptText = useMemo(() => {
    if (!near || modal) return null
    const npc = sc.npcs.find((n) => n.id === near)
    if (npc) {
      if (s.phase === 'citizen' && npc.interact?.startsWith('action:')) {
        const id = npc.interact.slice(7)
        const def = ACTIONS.find((a) => a.id === id)!
        return `${def.label} · ${def.cost} day${def.cost > 1 ? 's' : ''}`
      }
      return `Speak with ${npc.name}`
    }
    return sc.items.find((i) => i.id === near)?.prompt ?? null
  }, [near, sc, modal, s.phase])
  const markers = useMemo(
    () => [...sc.npcs.filter((n) => n.marker).map((n) => ({ pos: n.pos, kind: n.marker! })), ...sc.items.filter((i) => i.marker).map((i) => ({ pos: i.pos, kind: i.marker! }))],
    [sc],
  )
  const eyebrow =
    s.phase === 'founder'
      ? `Act ${currentAct(s)?.numeral ?? ''} · ${currentAct(s)?.title ?? ''} · Year ${s.year}`
      : s.phase === 'citizen'
        ? `${PERSONA.name} · Year ${s.year}`
        : `${s.name} · Year ${s.year}`
  const objectiveTarget = sc.objective.target

  const places = useMemo(() => {
    if (s.phase !== 'citizen') return []
    const out: { id: string; name: string; note?: string; pos: V2; pending: string }[] = []
    for (const a of ACTIONS) {
      const n = sc.npcs.find((x) => x.interact === `action:${a.id}`) ?? null
      const it = sc.items.find((x) => x.id === `action:${a.id}`) ?? null
      const pos = n?.pos ?? it?.pos
      if (!pos) continue
      const k = ACTION_KEEPERS[a.id]
      const taken = s.citizen!.taken.includes(a.id)
      const tried = s.citizen!.attempted.includes(a.id)
      out.push({ id: a.id, name: `${placeName(k.place, s)}: ${a.label}`, note: taken ? 'visited' : tried ? 'closed to you' : `${a.cost} day${a.cost > 1 ? 's' : ''}`, pos, pending: n?.id ?? it!.id })
    }
    out.push({ id: 'decide', name: 'The notice board: decide what you will do', pos: PLACES.noticeboard.door, pending: 'decide' })
    return out
  }, [s, sc])

  const look = s.phase === 'founder' ? FOUNDER_LOOK : CITIZEN_LOOK
  const crowd =
    s.phase === 'founder' ? (sky.winter ? 5 : [8, 14, 12, 16][s.founder.act] ?? 12) : 18
  const guards = s.phase !== 'founder' && s.inst.emergency === 'standing' ? 5 : s.phase !== 'founder' ? 2 : 0
  const nearPlace = useMemo(() => {
    let best: { id: string; d: number } | null = null
    // computed lazily from the last known position (updated whenever `near` changes)
    for (const p of Object.values(PLACES)) {
      const d = Math.hypot(p.door[0] - live.current.pos.x, p.door[1] - live.current.pos.z)
      if (d < 16 && (!best || d < best.d)) best = { id: p.id, d }
    }
    return best ? placeName(best.id, s) : null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, s])

  /* ---------- render ---------- */

  const labels: Label[] = gov
    ? Object.values(PLACES)
        .filter((p) => p.id !== 'noticeboard' && p.id !== 'stones')
        .map((p) => ({
          id: 'place:' + p.id,
          at: [p.focus[0], 9, p.focus[1]] as [number, number, number],
          className: `g-govlabel ${hoverPillar === p.id ? 'on' : ''}`,
          content: placeName(p.id, s),
        }))
    : tour
      ? []
      : sc.npcs.map((n) => ({
          id: 'npc:' + n.id,
          at: [n.pos[0], 2.35 * (n.look.height ?? 1) + (n.marker ? 0.75 : 0.25), n.pos[1]] as [number, number, number],
          className: 'g-nametag',
          near: 22,
          pinned: near === n.id,
          content: (
            <>
              <b>{n.name}</b>
              <span>{n.role}</span>
            </>
          ),
        }))

  const tourStop = tour?.stops[tour.i]
  const tourDone = tour && tour.i >= tour.stops.length

  return (
    <div className={`g-root ${s.phase === 'founder' ? 'founder' : 'citizen'}`}>
      <Canvas frameloop={s.phase === 'portrait' ? 'never' : 'always'} shadows={lowGfx ? false : true} dpr={lowGfx ? 1 : [1, 1.75]} camera={{ fov: 42, near: 0.5, far: 1200, position: [0, 60, 80] }} gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => (gl.toneMapping = THREE.ACESFilmicToneMapping)}>
        <PerformanceMonitor onDecline={() => setLowGfx(true)} flipflops={2} />
        <LabelProjector labels={labels} from={live} />
        <Suspense fallback={null}>
          <World s={s} sky={sky} still={reduced} focus={focus} />
          <Player live={live} walk={walk} look={look} onStep={(run) => sound.step(run, sky.winter)} />
          <CameraRig live={live} reduced={reduced} />
          <PointerControls live={live} walk={walk} items={targets} />
          <Proximity live={live} targets={targets} onNear={setNear} onArrive={(id) => interact(id)} />
          {sc.npcs.map((n) => (
            <NpcFigure key={n.id} npc={n} live={live} highlight={near === n.id} />
          ))}
          {sc.items.map((i) => (
            <ItemFigure key={i.id} item={i} highlight={near === i.id} />
          ))}
          <Crowd count={crowd} guards={guards} still={reduced} seed={s.phase === 'founder' ? s.founder.act + 1 : 9} />
          {gov && hoverPillar && PLACES[hoverPillar] && <Halo p={[PLACES[hoverPillar].focus[0], 0, PLACES[hoverPillar].focus[1]]} r={12} />}
          {objectiveTarget && !gov && !tour && <ObjectiveHalo pos={objectiveTarget} />}
        </Suspense>
      </Canvas>
      <LabelLayer labels={labels} />

      {/* HUD */}
      {!tour && !gov && s.phase !== 'revelation' && (
        <>
          <ObjectivePanel eyebrow={eyebrow} objective={sc.objective} />
          <Minimap live={live} objective={sc.objective} markers={markers} labels={nearPlace ? [{ id: 'p', name: nearPlace }] : []} />
          <div className="g-status">
            {s.phase === 'citizen' && s.citizen && (
              <div className="g-days" aria-label={`${s.citizen.attention} days left`}>
                {Array.from({ length: s.citizen.attentionMax }, (_, k) => (
                  <i key={k} className={k < s.citizen!.attention ? 'on' : ''} />
                ))}
                <span>{s.citizen.attention} days left</span>
              </div>
            )}
            <div className="g-buttons">
              {s.phase === 'founder' && (
                <button onClick={() => s.founder.stage !== 'allocate' && setGov(true)} aria-label="Governance view (G)">
                  Governance <kbd>G</kbd>
                </button>
              )}
              {s.phase === 'citizen' && (
                <button onClick={() => setOverlay({ k: 'journal' })} aria-label="Journal (J)">
                  Journal <kbd>J</kbd>
                </button>
              )}
              <button onClick={() => setOverlay({ k: 'companion', id: s.phase === 'founder' ? (currentDecision(s)?.companion ?? null) : 'synthesis' })} aria-label="Companion (C)">
                Companion <kbd>C</kbd>
              </button>
              <button onClick={() => setOverlay({ k: 'pause' })} aria-label="Pause (Esc)">
                Menu <kbd>Esc</kbd>
              </button>
            </div>
          </div>
          {!modal && <Prompt text={promptText} onPress={() => near && interact(near)} />}
          {!modal && <TouchStick />}
          {!modal && near && (
            <button className="g-touch-e" onClick={() => interact(near)} aria-label="Interact">
              E
            </button>
          )}
          {s.phase === 'founder' && progress.heard.length === 0 && s.founder.act === 0 && !modal && (
            <div className="g-tutorial">
              <Key2 k="W A S D" /> walk · <Key2 k="Shift" /> run · <Key2 k="E" /> talk · drag to look · or click where you want to go
            </div>
          )}
        </>
      )}
      {banner && (
        <div className="g-banner" role="status">
          {banner.split('\n')[0]}
          {banner.includes('\n') && (
            <>
              <div className="epi">{banner.split('\n')[1]}</div>
              <div className="src">{banner.split('\n')[2]}</div>
            </>
          )}
        </div>
      )}

      {/* governance */}
      {gov && s.phase === 'founder' && <Governance s={s} set={set} onClose={() => setGov(false)} onHover={setHoverPillar} />}

      {/* tour */}
      {tour && !tourDone && tourStop && (
        <div className="g-tour" role="dialog" aria-label="How your founding shaped the citizen's judgment">
          <div className="g-eyebrow">
            {placeName(tourStop.place, s)} · {tour.i + 1} of {tour.stops.length}
          </div>
          <p className="f">{tourStop.title}</p>
          <p className="c">{tourStop.text}</p>
          <div className="g-actions">
            <button className="g-btn seal" onClick={tourNext} autoFocus>
              {tour.i < tour.stops.length - 1 ? 'Next' : 'What lay behind the Edict'} <Key2 k="E" />
            </button>
            <button className="g-btn ghost" onClick={() => setTour({ ...tour, i: tour.stops.length })}>
              Skip
            </button>
          </div>
        </div>
      )}
      {tour && tourDone && (
        <div className="g-report over">
          <Revelation s={s} set={set} />
        </div>
      )}
      {s.phase === 'revelation' && !tour && (
        <div className="g-report over">
          <Revelation s={s} set={set} />
        </div>
      )}

      {/* overlays */}
      {overlay?.k === 'dialogue' && (
        <Dialogue
          key={overlay.lines.map((l) => l.text).join('|').slice(0, 80)}
          lines={overlay.lines}
          onDone={() => {
            const after = overlay.after
            setOverlay(null)
            after?.()
          }}
        />
      )}
      {overlay?.k === 'decree' && s.phase === 'founder' && currentDecision(s) && <Decree s={s} set={set} onClose={() => setOverlay(null)} onCompanion={(id) => setOverlay({ k: 'companion', id })} />}
      {overlay?.k === 'winter' && (
        <WinterPanel
          s={s}
          set={set}
          onClose={() => {
            setOverlay({
              k: 'dialogue',
              lines: consequenceLines(s),
              after: () => set(proceed),
            })
          }}
        />
      )}
      {overlay?.k === 'journal' && s.phase === 'citizen' && (
        <Journal
          s={s}
          set={set}
          onClose={() => setOverlay(null)}
          onDecide={() => setOverlay({ k: 'finals' })}
          places={places}
          onTravel={(id) => {
            const p = places.find((x) => x.id === id)
            setOverlay(null)
            if (p) travelTo(p.pos, p.pending)
          }}
        />
      )}
      {overlay?.k === 'findings' && <Findings s={s} ids={overlay.ids} onClose={() => setOverlay(null)} />}
      {overlay?.k === 'edict' && <EdictDoc s={s} onClose={() => setOverlay({ k: 'first' })} />}
      {overlay?.k === 'first' && <FirstJudgment set={set} onDone={() => setOverlay(null)} />}
      {overlay?.k === 'finals' && <Finals s={s} set={set} onClose={() => setOverlay(null)} />}
      {overlay?.k === 'years' && (
        <YearsPass
          s={s}
          onDone={() => {
            setOverlay(null)
            set(endInterlude)
          }}
        />
      )}
      {overlay?.k === 'reversal' && (
        <ReversalCine
          s={s}
          onDone={() => {
            setOverlay(null)
            live.current.pos.set(-26, 0, 37.5)
            live.current.heading = Math.PI * 0.8
            live.current.cam.mode = 'follow'
            live.current.cam.yaw = 0.6
            setBanner('Year 101 · The River Ward')
            sound.bell(2)
          }}
        />
      )}
      {overlay?.k === 'pause' && (
        <Pause
          citizen={s.phase !== 'founder'}
          onResume={() => setOverlay(null)}
          onTitle={onTitle}
          onCompanion={() => setOverlay({ k: 'companion', id: null })}
          onChronicle={() => setOverlay({ k: 'chronicle' })}
          reduced={reduced}
          setReduced={setReduced}
        />
      )}
      {overlay?.k === 'companion' && (
        <div className="g-drawer-host">
          <CompanionDrawer initial={overlay.id} onClose={() => setOverlay(null)} />
        </div>
      )}
      {overlay?.k === 'chronicle' && (
        <div className="g-drawer-host">
          <ChronicleDrawer s={s} citizen={s.phase !== 'founder'} onClose={() => setOverlay(null)} />
        </div>
      )}
      {s.phase === 'portrait' && (
        <div className="g-report over">
          <Portrait s={s} onReplay={onReplay} onTitle={onTitle} />
        </div>
      )}
    </div>
  )
}

function Key2({ k }: { k: string }) {
  return <kbd className="g-key">{k}</kbd>
}

function ObjectiveHalo({ pos }: { pos: V2 }) {
  return <Halo p={[pos[0], 0, pos[1]]} r={1.6} />
}

void ACTS
