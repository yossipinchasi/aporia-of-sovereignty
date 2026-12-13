/**
 * The live scene: the player, the camera, named characters, the crowd,
 * markers, click-to-move and proximity detection.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { C, GEO, mat } from './art'
import { input, moveAxes } from './input'
import { ROADS, findPath, isBlocked, nearestFree, type V2, type Walk } from './layout'
import { Person, crowdLook, type Look, type Motion } from './Person'
import type { Interactable, Npc } from './quests'

/* ---------- shared mutable state for the frame loop ---------- */

export interface Live {
  pos: THREE.Vector3
  heading: number
  path: V2[] | null
  /** an interaction to trigger on arrival */
  pending: string | null
  cam: {
    mode: 'follow' | 'governance' | 'cinematic' | 'title'
    yaw: number
    pitch: number
    dist: number
    target: THREE.Vector3
    /** cinematic parameters */
    cineTarget: THREE.Vector3
    cineDist: number
    cinePitch: number
    cineSpin: number
  }
  near: string | null
  frozen: boolean
}

export function makeLive(start: V2): Live {
  return {
    pos: new THREE.Vector3(start[0], 0, start[1]),
    heading: Math.PI,
    path: null,
    pending: null,
    cam: {
      mode: 'follow',
      yaw: 0.35,
      pitch: 0.72,
      dist: 19,
      target: new THREE.Vector3(start[0], 0, start[1]),
      cineTarget: new THREE.Vector3(),
      cineDist: 40,
      cinePitch: 0.6,
      cineSpin: 0.05,
    },
    near: null,
    frozen: false,
  }
}

/* ---------- player ---------- */

export function Player({ live, walk, look, onStep }: { live: React.RefObject<Live>; walk: Walk; look: Look; onStep?: (running: boolean) => void }) {
  const ref = useRef<THREE.Group>(null)
  const motion = useRef<Motion>({ speed: 0, talk: 0 })
  const stepAcc = useRef(0)
  useFrame((_, rawDt) => {
    const L = live.current
    if (!L || !ref.current) return
    const dt = Math.min(rawDt, 0.05)
    let vx = 0
    let vz = 0
    let run = false
    if (!L.frozen && input.enabled) {
      const a = moveAxes()
      run = a.run
      if (a.x || a.y) {
        L.path = null
        L.pending = null
        // camera-relative: forward is away from the camera
        const yaw = L.cam.yaw
        const fx = -Math.sin(yaw)
        const fz = -Math.cos(yaw)
        const rx = Math.cos(yaw)
        const rz = -Math.sin(yaw)
        vx = fx * a.y + rx * a.x
        vz = fz * a.y + rz * a.x
      } else if (L.path && L.path.length) {
        const [tx, tz] = L.path[0]
        const dx = tx - L.pos.x
        const dz = tz - L.pos.z
        const d = Math.hypot(dx, dz)
        if (d < 0.35) {
          L.path.shift()
          if (!L.path.length) L.path = null
        } else {
          vx = dx / d
          vz = dz / d
          const remaining = L.path.reduce((acc, p, k) => acc + (k === 0 ? d : Math.hypot(p[0] - L.path![k - 1][0], p[1] - L.path![k - 1][1])), 0)
          run = remaining > 12
        }
      }
    }
    const speed = (run ? 9.5 : 5) * Math.min(1, Math.hypot(vx, vz))
    const m = Math.hypot(vx, vz)
    if (m > 0.01) {
      const nx = L.pos.x + (vx / m) * speed * dt
      const nz = L.pos.z + (vz / m) * speed * dt
      if (!isBlocked(walk, nx, nz)) {
        L.pos.x = nx
        L.pos.z = nz
      } else if (!isBlocked(walk, nx, L.pos.z)) L.pos.x = nx
      else if (!isBlocked(walk, L.pos.x, nz)) L.pos.z = nz
      else if (L.path) L.path = null
      const target = Math.atan2(vx, vz)
      let diff = target - L.heading
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      L.heading += diff * Math.min(1, dt * 12)
      stepAcc.current += speed * dt
      if (stepAcc.current > (run ? 1.6 : 1.1)) {
        stepAcc.current = 0
        onStep?.(run)
      }
    }
    motion.current.speed += (speed - motion.current.speed) * Math.min(1, dt * 10)
    ref.current.position.set(L.pos.x, 0, L.pos.z)
    ref.current.rotation.y = L.heading
  })
  return (
    <group ref={ref}>
      <Person look={look} motion={motion} />
    </group>
  )
}

/* ---------- camera ---------- */

export function CameraRig({ live, reduced }: { live: React.RefObject<Live>; reduced: boolean }) {
  const { camera } = useThree()
  const cur = useRef({ pos: new THREE.Vector3(0, 60, 80), look: new THREE.Vector3() })
  useFrame((_, rawDt) => {
    const L = live.current
    if (!L) return
    const dt = Math.min(rawDt, 0.05)
    const c = L.cam
    if (input.keys.has('q')) c.yaw += dt * 1.8
    if (input.keys.has('r')) c.yaw -= dt * 1.8
    c.yaw += input.yawDelta
    input.yawDelta = 0
    c.dist = Math.max(9, Math.min(48, c.dist + input.zoomDelta))
    input.zoomDelta = 0
    let target: THREE.Vector3
    let dist: number
    let pitch: number
    let yaw = c.yaw
    if (c.mode === 'governance') {
      // the city sits to the right of the governance panel
      target = new THREE.Vector3(-46, 0, 4)
      dist = 175
      pitch = 1.08
      yaw = 0
    } else if (c.mode === 'cinematic' || c.mode === 'title') {
      if (!reduced) c.yaw += dt * c.cineSpin
      yaw = c.yaw
      target = c.cineTarget
      dist = c.cineDist
      pitch = c.cinePitch
    } else {
      target = new THREE.Vector3(L.pos.x, 1.4, L.pos.z)
      dist = c.dist
      pitch = c.pitch
    }
    const want = new THREE.Vector3(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist)
    const k = reduced && c.mode !== 'follow' ? 1 : 1 - Math.pow(0.0015, dt)
    cur.current.pos.lerp(want, c.mode === 'follow' ? 1 - Math.pow(0.00002, dt) : k)
    cur.current.look.lerp(target, c.mode === 'follow' ? 1 - Math.pow(0.00002, dt) : k)
    camera.position.copy(cur.current.pos)
    camera.lookAt(cur.current.look)
    c.target.copy(target)
  })
  return null
}

/* ---------- mouse: drag to turn, click to walk, wheel to zoom ---------- */

export function PointerControls({ live, walk, items, onClickItem }: { live: React.RefObject<Live>; walk: Walk; items: { id: string; pos: V2 }[]; onClickItem?: (id: string) => void }) {
  const { gl, camera } = useThree()
  const itemsRef = useRef(items)
  itemsRef.current = items
  useEffect(() => {
    const el = gl.domElement
    let down: { x: number; y: number; moved: boolean; btn: number } | null = null
    const ray = new THREE.Raycaster()
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const pd = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, moved: false, btn: e.button }
    }
    const pm = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - down.x
      if (Math.abs(dx) > 6 || Math.abs(e.clientY - down.y) > 6) down.moved = true
      if (down.moved && live.current?.cam.mode === 'follow') {
        input.yawDelta -= e.movementX * 0.006
        const c = live.current.cam
        c.pitch = Math.max(0.3, Math.min(1.25, c.pitch + e.movementY * 0.004))
      }
    }
    const pu = (e: PointerEvent) => {
      const d = down
      down = null
      const L = live.current
      if (!d || d.moved || !L || L.frozen || L.cam.mode !== 'follow' || d.btn !== 0) return
      const r = el.getBoundingClientRect()
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = new THREE.Vector3()
      if (!ray.ray.intersectPlane(plane, hit)) return
      // clicking near a character or object walks there and interacts
      let pending: string | null = null
      let best = 2.6
      for (const it of itemsRef.current) {
        const dd = Math.hypot(it.pos[0] - hit.x, it.pos[1] - hit.z)
        if (dd < best) {
          best = dd
          pending = it.id
        }
      }
      const dest: V2 = pending ? itemsRef.current.find((i) => i.id === pending)!.pos : [hit.x, hit.z]
      const free = nearestFree(walk, dest[0], dest[1])
      const path = findPath(walk, [L.pos.x, L.pos.z], free)
      if (path) {
        L.path = path
        L.pending = pending
      }
      if (pending && onClickItem) onClickItem(pending)
    }
    const wheel = (e: WheelEvent) => {
      if (live.current?.cam.mode !== 'follow') return
      e.preventDefault()
      input.zoomDelta += e.deltaY * 0.02
    }
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm)
      window.removeEventListener('pointerup', pu)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl, camera, live, walk, onClickItem])
  return null
}

/* ---------- proximity: what can be interacted with right now ---------- */

export function Proximity({ live, targets, onNear, onArrive }: { live: React.RefObject<Live>; targets: { id: string; pos: V2; r: number }[]; onNear: (id: string | null) => void; onArrive: (id: string) => void }) {
  const tref = useRef(targets)
  tref.current = targets
  useFrame(() => {
    const L = live.current
    if (!L) return
    let best: string | null = null
    let bd = Infinity
    for (const t of tref.current) {
      const d = Math.hypot(t.pos[0] - L.pos.x, t.pos[1] - L.pos.z)
      if (d < t.r && d < bd) {
        bd = d
        best = t.id
      }
    }
    if (best !== L.near) {
      L.near = best
      onNear(best)
    }
    if (L.pending && best === L.pending && !L.frozen) {
      const id = L.pending
      L.pending = null
      L.path = null
      onArrive(id)
    }
  })
  return null
}

/* ---------- named characters ---------- */

function Marker({ kind, y = 2.7 }: { kind: Interactable['marker']; y?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.position.y = y + Math.sin(clock.elapsedTime * 2.4) * 0.12
    ref.current.rotation.y = clock.elapsedTime * 1.4
  })
  if (!kind) return null
  const color = kind === 'closed' ? C.terracotta : kind === 'done' ? '#8E9A88' : kind === 'inspect' ? C.paper : C.goldBright
  return (
    <group ref={ref} position={[0, y, 0]}>
      <mesh scale={kind === 'done' ? 0.18 : 0.28}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={kind === 'done' ? 0.1 : 0.55} flatShading />
      </mesh>
    </group>
  )
}

export function NpcFigure({ npc, live, highlight }: { npc: Npc; live: React.RefObject<Live>; highlight: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const motion = useRef<Motion>({ speed: 0, talk: 0 })
  useFrame((_, dt) => {
    const L = live.current
    if (!ref.current || !L) return
    const dx = L.pos.x - npc.pos[0]
    const dz = L.pos.z - npc.pos[1]
    const d = Math.hypot(dx, dz)
    // turn to face the player when they come close
    const want = d < 7 ? Math.atan2(dx, dz) : (ref.current.userData.base ?? 0)
    let diff = want - ref.current.rotation.y
    while (diff > Math.PI) diff -= Math.PI * 2
    while (diff < -Math.PI) diff += Math.PI * 2
    ref.current.rotation.y += diff * Math.min(1, dt * 4)
    motion.current.talk += ((highlight ? 0.6 : d < 7 ? 0.15 : 0) - motion.current.talk) * Math.min(1, dt * 3)
  })
  return (
    <group ref={ref} position={[npc.pos[0], 0, npc.pos[1]]} userData={{ base: 0 }}>
      <Person look={npc.look} motion={motion} selected={highlight} />
      <Marker kind={npc.marker} y={2.75 * (npc.look.height ?? 1)} />
    </group>
  )
}

export function ItemFigure({ item, highlight }: { item: Interactable; highlight: boolean }) {
  const glow = item.marker === 'objective'
  return (
    <group position={[item.pos[0], 0, item.pos[1]]}>
      {item.kind === 'decree' || item.kind === 'winter' ? (
        <group>
          <mesh geometry={GEO.box} material={mat(C.woodDark)} position={[0, 0.55, 0]} scale={[0.5, 1.1, 0.5]} castShadow />
          <mesh geometry={GEO.box} material={mat(C.wood)} position={[0, 1.15, 0]} rotation={[-0.35, 0, 0]} scale={[1.1, 0.08, 0.8]} castShadow />
          <mesh geometry={GEO.box} material={mat(C.paper)} position={[0, 1.21, 0]} rotation={[-0.35, 0, 0]} scale={[0.8, 0.02, 0.6]} />
          <mesh geometry={GEO.cyl12} material={mat(C.terracotta)} position={[0.22, 1.2, 0.18]} rotation={[-0.35, 0, 0]} scale={[0.16, 0.05, 0.16]} />
        </group>
      ) : item.kind === 'notice' || item.kind === 'decide' ? null : (
        <group>
          <mesh geometry={GEO.cyl8} material={mat(C.stoneDark)} position={[0, 0.45, 0]} scale={[0.6, 0.9, 0.6]} castShadow />
          <mesh geometry={GEO.cyl8} material={mat(C.paper)} position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.22, 0.7, 0.22]} />
          <mesh geometry={GEO.cyl8} material={mat(C.terracotta)} position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.24, 0.08, 0.24]} />
        </group>
      )}
      <Marker kind={item.marker} y={item.kind === 'decide' || item.kind === 'notice' ? 3 : 2.2} />
      {glow && <Beam />}
      {highlight && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.9, 1.1, 32]} />
          <meshBasicMaterial color={C.goldBright} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

/** A soft column of light marking the current objective, visible from afar. */
export function Beam({ h = 26 }: { h?: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(clock.elapsedTime * 2) * 0.05
  })
  return (
    <mesh ref={ref} position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.55, 0.9, h, 12, 1, true]} />
      <meshBasicMaterial color={C.goldBright} transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} fog={false} />
    </mesh>
  )
}

/* ---------- the crowd ---------- */

interface Walker {
  route: V2[]
  seg: number
  t: number
  dir: 1 | -1
  speed: number
  look: Look
  offset: number
  pause: number
}

export function Crowd({ count, guards, still, seed = 1 }: { count: number; guards: number; still: boolean; seed?: number }) {
  const walkers = useMemo(() => {
    const out: Walker[] = []
    for (let k = 0; k < count + guards; k++) {
      const route = ROADS[(k * 7 + seed) % ROADS.length]
      const guard = k >= count
      const look = guard
        ? { skin: '#D2A57E', hair: '#2B2119', tunic: C.forest, legs: '#2E2A24', hat: 'helm' as const, cloak: C.forestLight }
        : crowdLook(k * 3.7 + seed)
      out.push({ route, seg: (k * 3) % (route.length - 1), t: ((k * 0.37) % 1), dir: k % 2 ? 1 : -1, speed: guard ? 2.2 : 1.3 + ((k * 0.53) % 1) * 1.2, look, offset: ((k % 3) - 1) * 1.1, pause: 0 })
    }
    return out
  }, [count, guards, seed])
  return (
    <group>
      {walkers.map((w, k) => (
        <CrowdMember key={k} w={w} still={still} />
      ))}
      <Gatherings still={still} n={Math.min(4, Math.floor(count / 4))} />
    </group>
  )
}

function CrowdMember({ w, still }: { w: Walker; still: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const motion = useRef<Motion>({ speed: 0, talk: 0 })
  useFrame((_, rawDt) => {
    if (!ref.current) return
    const dt = still ? 0 : Math.min(rawDt, 0.05)
    if (w.pause > 0) {
      w.pause -= dt
      motion.current.speed = 0
    } else {
      const a = w.route[w.seg]
      const b = w.route[w.seg + 1]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      w.t += (w.dir * w.speed * dt) / len
      if (w.t > 1) {
        if (w.seg < w.route.length - 2) {
          w.seg++
          w.t = 0
        } else {
          w.t = 1
          w.dir = -1
          w.pause = 1 + Math.random() * 3
        }
      } else if (w.t < 0) {
        if (w.seg > 0) {
          w.seg--
          w.t = 1
        } else {
          w.t = 0
          w.dir = 1
          w.pause = 1 + Math.random() * 3
        }
      }
      motion.current.speed = w.speed
    }
    const a = w.route[w.seg]
    const b = w.route[w.seg + 1]
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const len = Math.hypot(dx, dz) || 1
    const nx = -dz / len
    const nz = dx / len
    ref.current.position.set(a[0] + dx * w.t + nx * w.offset, 0, a[1] + dz * w.t + nz * w.offset)
    ref.current.rotation.y = Math.atan2(dx * w.dir, dz * w.dir)
  })
  return (
    <group ref={ref}>
      <Person look={w.look} motion={motion} />
    </group>
  )
}

/** Small knots of people talking in the squares. */
function Gatherings({ n, still }: { n: number; still: boolean }) {
  const spots: V2[] = [
    [-7, 7],
    [19, -11],
    [26, -21],
    [6, 40],
    [47, 3],
    [-31, 17],
  ]
  return (
    <group>
      {spots.slice(0, n + 1).map((sp, k) => (
        <group key={k} position={[sp[0], 0, sp[1]]}>
          {[0, 1, 2].map((j) => {
            const a = (j / 3) * Math.PI * 2 + k
            return <Talker key={j} p={[Math.cos(a) * 1.1, Math.sin(a) * 1.1]} face={a + Math.PI} look={crowdLook(k * 11 + j * 5)} still={still} />
          })}
        </group>
      ))}
    </group>
  )
}

function Talker({ p, face, look, still }: { p: V2; face: number; look: Look; still: boolean }) {
  const motion = useRef<Motion>({ speed: 0, talk: 0.3 })
  useFrame(({ clock }) => {
    motion.current.talk = still ? 0 : 0.25 + Math.max(0, Math.sin(clock.elapsedTime * 0.7 + p[0] * 3)) * 0.6
  })
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, Math.atan2(-p[0], -p[1]) + face * 0, 0]}>
      <Person look={look} motion={motion} />
    </group>
  )
}
