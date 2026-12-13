/**
 * The landscape and the ordinary city: terrain, water, roads, houses,
 * trees, ships, sky and light. Institutions are in Buildings.tsx.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { GameState } from '../sim/types'
import { C, Crates, Cart, Cypress, GEO, Lamp, Olive, mat } from './art'
import { Institutions } from './Buildings'
import { BRIDGES, PIERS, PLAZAS, RIVER_HALF, RIVER_POINTS, ROADS, ROAD_HALF, SEA_X, allHouses, growth, houseRect, props, riverZ } from './layout'

/* ---------- terrain with hills beyond the walls ---------- */

function hillHeight(x: number, z: number) {
  // the shore shelves down under the sea
  if (x > SEA_X + 0.5) return -Math.min(4, (x - SEA_X - 0.5) * 0.6)
  // flat inside the city; hills rise to the north and west
  const north = Math.max(0, -z - 56)
  const west = Math.max(0, -x - 88)
  const south = Math.max(0, z - 66)
  let h = north * 0.32 + west * 0.38 + south * 0.2
  h += (north + west > 0 ? 1 : 0) * (Math.sin(x * 0.13) * 2.2 + Math.cos(z * 0.11) * 2 + Math.sin((x + z) * 0.07) * 3)
  return Math.max(0, h)
}

function Terrain({ winter }: { winter: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 340, 140, 112).rotateX(-Math.PI / 2)
    const pos = g.attributes.position as THREE.BufferAttribute
    const colors: number[] = []
    const cg = new THREE.Color()
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k) - 20
      const z = pos.getZ(k)
      pos.setX(k, x)
      const h = hillHeight(x, z)
      pos.setY(k, h)
      const n = Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.5 + 0.5
      if (winter) cg.set(C.snow).lerp(new THREE.Color('#D9DCD8'), n * 0.4)
      else if (h > 6) cg.set(C.grassDark).lerp(new THREE.Color('#8E8A66'), n)
      else if (x > SEA_X - 6) cg.set(C.sand)
      else cg.set(C.ground).lerp(new THREE.Color(C.grass), n * 0.55 + (x < -40 ? 0.25 : 0))
      colors.push(cg.r, cg.g, cg.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [winter])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={1} />
    </mesh>
  )
}

/* ---------- roads and plazas ---------- */

function Roads({ winter }: { winter: boolean }) {
  const segs = useMemo(() => {
    const out: { x: number; z: number; len: number; rot: number }[] = []
    for (const r of ROADS)
      for (let k = 0; k < r.length - 1; k++) {
        const [x0, z0] = r[k]
        const [x1, z1] = r[k + 1]
        out.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, len: Math.hypot(x1 - x0, z1 - z0) + ROAD_HALF * 1.2, rot: Math.atan2(z1 - z0, x1 - x0) })
      }
    return out
  }, [])
  const c = winter ? '#E4E2DC' : '#DCCFB2'
  return (
    <group>
      {segs.map((s, k) => (
        <mesh key={k} geometry={GEO.box} material={mat(c)} position={[s.x, 0.03, s.z]} rotation={[0, -s.rot, 0]} scale={[s.len, 0.06, ROAD_HALF * 2]} receiveShadow />
      ))}
      {PLAZAS.map((p, k) => (
        <mesh key={k} geometry={GEO.cyl12} material={mat(winter ? '#E6E4DE' : '#E2D6BC')} position={[p.c[0], 0.04, p.c[1]]} scale={[p.r * 2, 0.08, p.r * 2]} receiveShadow />
      ))}
      {/* paving ring in the central square */}
      <mesh geometry={GEO.cyl12} material={mat(C.stoneDark)} position={[0, 0.06, 0]} scale={[7, 0.08, 7]} receiveShadow />
      <mesh geometry={GEO.cyl12} material={mat(C.stoneLight)} position={[0, 0.08, 0]} scale={[6, 0.08, 6]} receiveShadow />
    </group>
  )
}

/* ---------- water ---------- */

function River({ winter }: { winter: boolean }) {
  const geo = useMemo(() => {
    const pts: number[] = []
    const idx: number[] = []
    const xs: number[] = []
    for (let x = RIVER_POINTS[0][0]; x <= SEA_X + 4; x += 1.5) xs.push(x)
    xs.forEach((x, k) => {
      const z = riverZ(x)
      pts.push(x, 0.05, z - RIVER_HALF, x, 0.05, z + RIVER_HALF)
      if (k > 0) {
        const a = (k - 1) * 2
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])
  const banks = useMemo(() => {
    const out: { x: number; z: number; rot: number; len: number }[] = []
    for (let x = RIVER_POINTS[0][0]; x < SEA_X; x += 4) {
      const z0 = riverZ(x)
      const z1 = riverZ(x + 4)
      for (const side of [-1, 1]) out.push({ x: x + 2, z: (z0 + z1) / 2 + side * (RIVER_HALF + 0.3), rot: Math.atan2(z1 - z0, 4), len: 4.3 })
    }
    return out
  }, [])
  return (
    <group>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial color={winter ? '#AFC3C2' : C.river} roughness={0.35} metalness={0.1} flatShading />
      </mesh>
      {banks.map((b, k) => (
        <mesh key={k} geometry={GEO.box} material={mat(C.stoneDark)} position={[b.x, 0.22, b.z]} rotation={[0, -b.rot, 0]} scale={[b.len, 0.45, 0.6]} receiveShadow />
      ))}
      {BRIDGES.map((b) => {
        const z = riverZ(b.x)
        return (
          <group key={b.x} position={[b.x, 0, z]}>
            <mesh geometry={GEO.box} material={mat(C.stone)} position={[0, 0.35, 0]} scale={[b.w, 0.3, RIVER_HALF * 2 + 2.6]} receiveShadow castShadow />
            {[-1, 1].map((sx) => (
              <mesh key={sx} geometry={GEO.box} material={mat(C.stoneDark)} position={[(sx * b.w) / 2, 0.85, 0]} scale={[0.35, 0.8, RIVER_HALF * 2 + 2.6]} castShadow />
            ))}
            <mesh geometry={GEO.cyl12} material={mat(C.stoneDark)} position={[0, -0.2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.8, b.w, 3.2]} />
          </group>
        )
      })}
    </group>
  )
}

function Sea({ still }: { still: boolean }) {
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.PlaneGeometry(260, 360, 64, 90).rotateX(-Math.PI / 2).translate(SEA_X + 130, 0, 0), [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  useFrame(({ clock }) => {
    if (!ref.current || still) return
    const t = clock.elapsedTime
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let k = 0; k < pos.count; k++) {
      const x = base[k * 3]
      const z = base[k * 3 + 2]
      pos.setY(k, -0.2 + Math.sin(x * 0.18 + t * 1.1) * 0.22 + Math.cos(z * 0.21 + t * 0.8) * 0.18)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <mesh ref={ref} geometry={geo} receiveShadow>
      <meshStandardMaterial color={C.sea} roughness={0.3} metalness={0.15} flatShading />
    </mesh>
  )
}

function Quay() {
  return (
    <group>
      <mesh geometry={GEO.box} material={mat(C.stoneDark)} position={[SEA_X - 0.5, 0.3, 0]} scale={[1.6, 0.6, 130]} receiveShadow />
      {PIERS.map((p, k) => (
        <group key={k}>
          <mesh geometry={GEO.box} material={mat(C.wood)} position={[p.x, 0.45, p.z]} scale={[p.w, 0.2, p.d]} receiveShadow castShadow />
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} geometry={GEO.cyl8} material={mat(C.woodDark)} position={[p.x - p.w / 2 + 1 + i * 2.4, 0, p.z + (i % 2 ? 1.4 : -1.4)]} scale={[0.3, 1.6, 0.3]} />
          ))}
        </group>
      ))}
    </group>
  )
}

function Ship({ p, rot, sail, still, scale = 1 }: { p: [number, number]; rot: number; sail: string; still: boolean; scale?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current || still) return
    const t = clock.elapsedTime + p[0]
    ref.current.position.y = Math.sin(t * 1.3) * 0.15
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.04
  })
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, rot, 0]} scale={scale}>
      <group ref={ref}>
        <mesh geometry={GEO.box} material={mat(C.woodDark)} position={[0, 0.5, 0]} scale={[6, 1.2, 2]} castShadow />
        <mesh geometry={GEO.cone4} material={mat(C.woodDark)} position={[3.6, 0.5, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1.8, 1.4, 1.2]} castShadow />
        <mesh geometry={GEO.box} material={mat(C.wood)} position={[0, 1.15, 0]} scale={[6.2, 0.15, 2.1]} />
        <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[0, 4, 0]} scale={[0.18, 6, 0.18]} castShadow />
        <mesh geometry={GEO.box} material={mat(sail)} position={[0.2, 4.2, 0]} rotation={[0, 0.2, 0]} scale={[0.08, 3.6, 3.4]} castShadow />
      </group>
    </group>
  )
}

/* ---------- ordinary houses (instanced) ---------- */

function Houses({ s, winter }: { s: GameState; winter: boolean }) {
  const g = growth(s)
  const houses = useMemo(() => allHouses().filter((h) => h.level <= g), [g])
  const walls = useRef<THREE.InstancedMesh>(null)
  const roofs = useRef<THREE.InstancedMesh>(null)
  const doors = useRef<THREE.InstancedMesh>(null)
  const wins = useRef<THREE.InstancedMesh>(null)
  const max = allHouses().length
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const col = new THREE.Color()
    const wallCols = [C.plaster, C.plasterWarm, C.plasterRose, C.stoneLight, '#E9D9B8']
    const roofCols = winter ? ['#ECEAE4', '#E2E0DA'] : [C.terracotta, C.roofOld, C.terracottaDark, '#B86E4E']
    houses.forEach((h, k) => {
      const r = houseRect(h)
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), h.rot ? Math.PI / 2 : 0)
      m.compose(new THREE.Vector3(h.x, h.h / 2, h.z), q, new THREE.Vector3(h.w, h.h, h.d))
      walls.current!.setMatrixAt(k, m)
      walls.current!.setColorAt(k, col.set(wallCols[Math.floor(h.hue * wallCols.length)]))
      m.compose(new THREE.Vector3(h.x, h.h, h.z), q, new THREE.Vector3(h.w + 0.5, 1.2 + h.w * 0.18, h.d + 0.5))
      roofs.current!.setMatrixAt(k, m)
      roofs.current!.setColorAt(k, col.set(roofCols[Math.floor((h.hue * 7) % 1 * roofCols.length)]))
      // door on the long side facing +z (local)
      const dl = new THREE.Vector3(0, 0.95, h.d / 2 + 0.03).applyQuaternion(q)
      m.compose(new THREE.Vector3(h.x + dl.x, 0.95, h.z + dl.z), q, new THREE.Vector3(0.9, 1.9, 0.08))
      doors.current!.setMatrixAt(k, m)
      const wl = new THREE.Vector3(h.w * 0.28, h.h * 0.62, h.d / 2 + 0.03).applyQuaternion(q)
      m.compose(new THREE.Vector3(h.x + wl.x, wl.y, h.z + wl.z), q, new THREE.Vector3(0.6, 0.7, 0.08))
      wins.current!.setMatrixAt(k, m)
      void r
    })
    for (const im of [walls, roofs, doors, wins]) {
      im.current!.count = houses.length
      im.current!.instanceMatrix.needsUpdate = true
      if (im.current!.instanceColor) im.current!.instanceColor.needsUpdate = true
    }
  }, [houses, winter])
  return (
    <group>
      <instancedMesh ref={walls} args={[GEO.box, undefined, max]} castShadow receiveShadow>
        <meshStandardMaterial flatShading roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[GEO.gable, undefined, max]} castShadow>
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={doors} args={[GEO.box, mat(C.woodDark), max]} />
      <instancedMesh ref={wins} args={[GEO.box, mat('#3A3226'), max]} />
    </group>
  )
}

/* ---------- trees and furniture ---------- */

function Props({ winter, night }: { winter: boolean; night: boolean }) {
  const ps = props()
  return (
    <group>
      {ps.map((p, k) => {
        const pos: [number, number, number] = [p.x, 0, p.z]
        if (p.kind === 'olive') return <Olive key={k} p={pos} rot={p.rot} s={0.9 + ((k * 37) % 10) / 25} />
        if (p.kind === 'cypress') return <Cypress key={k} p={pos} s={0.85 + ((k * 13) % 10) / 30} />
        if (p.kind === 'lamp') return <Lamp key={k} p={pos} lit={night} />
        if (p.kind === 'crates') return <Crates key={k} p={pos} rot={p.rot} />
        if (p.kind === 'cart') return <Cart key={k} p={pos} rot={p.rot} load={!winter} />
        if (p.kind === 'well')
          return (
            <group key={k} position={pos}>
              <mesh geometry={GEO.cyl12} material={mat(C.stoneDark)} position={[0, 0.5, 0]} scale={[2, 1, 2]} castShadow />
              <mesh geometry={GEO.cyl12} material={mat(C.river)} position={[0, 1.02, 0]} scale={[1.6, 0.05, 1.6]} />
              <mesh geometry={GEO.box} material={mat(C.woodDark)} position={[0, 2, 0]} scale={[2.2, 0.15, 0.15]} />
              {[-1, 1].map((sx) => (
                <mesh key={sx} geometry={GEO.box} material={mat(C.woodDark)} position={[sx, 1.5, 0]} scale={[0.15, 1.2, 0.15]} />
              ))}
            </group>
          )
        return null
      })}
    </group>
  )
}

/* ---------- sky and light ---------- */

export interface Sky {
  /** 0..1 fraction of the day; 0.5 is noon */
  tod: number
  winter: boolean
}

function lerpColor(a: string, b: string, t: number) {
  return new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)))
}

export function skyColors({ tod, winter }: Sky) {
  const sunUp = Math.sin((tod - 0.25) * Math.PI * 2) // 1 at noon, -1 at midnight
  const day = Math.max(0, Math.min(1, sunUp * 2 + 0.3))
  const dusk = Math.max(0, 1 - Math.abs(sunUp) * 3)
  const top = lerpColor('#1B2533', winter ? '#AFC0CC' : '#9DBFCB', day)
  const horizon = lerpColor('#3A3C48', winter ? '#E3E4E0' : '#F1E3C6', day).lerp(new THREE.Color('#E7A070'), dusk * 0.5)
  return { top, horizon, day, dusk, sunUp }
}

function SkyDome({ sky }: { sky: Sky }) {
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.SphereGeometry(500, 24, 16), [])
  useEffect(() => {
    const { top, horizon } = skyColors(sky)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const cols: number[] = []
    const c = new THREE.Color()
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k) / 500
      c.copy(horizon).lerp(top, Math.max(0, Math.min(1, y * 1.6)))
      cols.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  }, [sky.tod, sky.winter, geo, sky])
  return (
    <mesh ref={ref} geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  )
}

/** Lights. The sun's shadow frustum follows a target so shadows stay crisp near the player. */
export function Lights({ sky, target }: { sky: Sky; target: React.RefObject<THREE.Vector3 | null> }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const { scene } = useThree()
  const { horizon, day, dusk } = skyColors(sky)
  useEffect(() => {
    scene.fog = new THREE.Fog(horizon, 120, 420)
    scene.background = horizon
  }, [scene, horizon])
  useFrame(() => {
    const l = sun.current
    if (!l) return
    const t = target.current ?? new THREE.Vector3()
    const ang = (sky.tod - 0.25) * Math.PI * 2
    const dir = new THREE.Vector3(Math.cos(ang) * 0.8 + 0.2, Math.max(0.25, Math.sin(ang)) * 1.1, 0.55).normalize()
    l.position.set(t.x + dir.x * 80, dir.y * 80, t.z + dir.z * 80)
    l.target.position.set(t.x, 0, t.z)
    l.target.updateMatrixWorld()
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={[sky.winter ? '#DCE6EE' : '#F6EBD3', '#6E6A55', 0.35 + day * 0.75]} />
      <directionalLight
        ref={sun}
        castShadow
        intensity={0.25 + day * 2.1}
        color={new THREE.Color(sky.winter ? '#EEF2F4' : '#FFE9C4').lerp(new THREE.Color('#F0955E'), dusk * 0.6)}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <ambientLight intensity={day < 0.3 ? 0.25 : 0.05} color="#7D8BB0" />
    </>
  )
}

/* ---------- snow ---------- */

function Snow({ around }: { around: React.RefObject<THREE.Vector3 | null> }) {
  const N = 1800
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const a = new Float32Array(N * 3)
    for (let k = 0; k < N; k++) {
      a[k * 3] = (Math.random() - 0.5) * 120
      a[k * 3 + 1] = Math.random() * 40
      a[k * 3 + 2] = (Math.random() - 0.5) * 120
    }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3))
    return g
  }, [])
  useFrame((_, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute
    for (let k = 0; k < N; k++) {
      let y = p.getY(k) - dt * 3.5
      if (y < 0) y += 40
      p.setY(k, y)
      p.setX(k, p.getX(k) + Math.sin(y * 0.3 + k) * dt * 0.6)
    }
    p.needsUpdate = true
    const c = around.current
    if (ref.current && c) ref.current.position.set(c.x, 0, c.z)
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#FFFFFF" size={0.35} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
    </points>
  )
}

/* ---------- the whole world ---------- */

export function World({ s, sky, still, focus }: { s: GameState; sky: Sky; still: boolean; focus: React.RefObject<THREE.Vector3 | null> }) {
  const night = skyColors(sky).day < 0.35
  const shipCount = s.phase === 'founder' ? Math.min(5, 1 + s.founder.act + (s.inst.charter ? 1 : 0)) : 5
  const ships: { p: [number, number]; rot: number; sail: string; scale?: number }[] = [
    { p: [70, -4], rot: 0.1, sail: C.paper },
    { p: [80, 16], rot: -0.3, sail: C.cloth1 },
    { p: [66, 15], rot: 0.2, sail: C.cloth2 },
    { p: [96, -22], rot: 0.5, sail: C.paper, scale: 1.3 },
    { p: [88, 34], rot: -0.6, sail: C.cloth4 },
  ]
  return (
    <group>
      <SkyDome sky={sky} />
      <Lights sky={sky} target={focus} />
      <Terrain winter={sky.winter} />
      <Roads winter={sky.winter} />
      <River winter={sky.winter} />
      <Sea still={still} />
      <Quay />
      {ships.slice(0, shipCount).map((sh, k) => (
        <Ship key={k} {...sh} still={still} />
      ))}
      <Houses s={s} winter={sky.winter} />
      <Props winter={sky.winter} night={night} />
      <Institutions s={s} still={still} />
      {sky.winter && !still && <Snow around={focus} />}
    </group>
  )
}
