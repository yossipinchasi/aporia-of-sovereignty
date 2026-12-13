/**
 * The art kit: palette, shared materials and low-poly primitives.
 * Everything in the world is built from these, so the style stays coherent.
 */
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

export const C = {
  paper: '#F5F0E6',
  stone: '#E3D7BF',
  stoneLight: '#EFE6D2',
  stoneDark: '#C7B48F',
  stoneShade: '#A9977A',
  plaster: '#EADFC8',
  plasterWarm: '#E7CFAE',
  plasterRose: '#E2C3AD',
  terracotta: '#B5603F',
  terracottaDark: '#94492F',
  roofOld: '#A35F4B',
  wood: '#7A5A3A',
  woodDark: '#5A4129',
  forest: '#183B32',
  forestLight: '#2E5A4B',
  gold: '#A78B55',
  goldBright: '#C9A764',
  ink: '#242824',
  sea: '#3D6B70',
  seaDeep: '#2D5559',
  river: '#55807C',
  sand: '#D8C69E',
  ground: '#C9BB8E',
  grass: '#A3A56E',
  grassDark: '#7F8A55',
  olive: '#6E7A48',
  oliveDark: '#55603A',
  cypress: '#36462B',
  cloth1: '#A35F4B',
  cloth2: '#E8DFCC',
  cloth3: '#2E5A4B',
  cloth4: '#A78B55',
  snow: '#F2F0EA',
}

const matCache = new Map<string, THREE.MeshStandardMaterial>()
export function mat(color: string, opts: { rough?: number; emissive?: string; flat?: boolean; metal?: number } = {}) {
  const key = `${color}|${opts.rough ?? 0.92}|${opts.emissive ?? ''}|${opts.flat ?? true}|${opts.metal ?? 0}`
  let m = matCache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.92,
      metalness: opts.metal ?? 0,
      flatShading: opts.flat ?? true,
      emissive: new THREE.Color(opts.emissive ?? '#000000'),
      emissiveIntensity: opts.emissive ? 0.9 : 0,
    })
    matCache.set(key, m)
  }
  return m
}

/* ---------- shared geometries ---------- */

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cyl12: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone4: new THREE.ConeGeometry(0.7071, 1, 4, 1).rotateY(Math.PI / 4),
  cone8: new THREE.ConeGeometry(0.5, 1, 8),
  ico: new THREE.IcosahedronGeometry(0.5, 0),
  ico1: new THREE.IcosahedronGeometry(0.5, 1),
  sphere: new THREE.SphereGeometry(0.5, 10, 8),
  gable: gableGeometry(),
}

/** A unit triangular prism: 1 wide (x), 1 tall (y), 1 deep (z); base at y=0. */
function gableGeometry() {
  const g = new THREE.BufferGeometry()
  const v = [
    // front triangle
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5,
    // back triangle
    0.5, 0, -0.5, -0.5, 0, -0.5, 0, 1, -0.5,
    // left slope
    -0.5, 0, -0.5, -0.5, 0, 0.5, 0, 1, 0.5, -0.5, 0, -0.5, 0, 1, 0.5, 0, 1, -0.5,
    // right slope
    0.5, 0, 0.5, 0.5, 0, -0.5, 0, 1, -0.5, 0.5, 0, 0.5, 0, 1, -0.5, 0, 1, 0.5,
    // bottom
    -0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5,
  ]
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return g
}

/* ---------- primitives ---------- */

type P3 = [number, number, number]

export function Block({ p, s, c, r = 0, shadow = true }: { p: P3; s: P3; c: string; r?: number; shadow?: boolean }) {
  return <mesh geometry={GEO.box} material={mat(c)} position={p} scale={s} rotation={[0, r, 0]} castShadow={shadow} receiveShadow />
}

export function Gable({ p, s, c, r = 0 }: { p: P3; s: P3; c: string; r?: number }) {
  return <mesh geometry={GEO.gable} material={mat(c)} position={p} scale={s} rotation={[0, r, 0]} castShadow receiveShadow />
}

export function Pyramid({ p, s, c }: { p: P3; s: P3; c: string }) {
  return <mesh geometry={GEO.cone4} material={mat(c)} position={[p[0], p[1] + s[1] / 2, p[2]]} scale={s} castShadow />
}

export function Column({ p, h, r = 0.32, c = C.stoneLight }: { p: P3; h: number; r?: number; c?: string }) {
  return (
    <group position={p}>
      <mesh geometry={GEO.cyl8} material={mat(c)} position={[0, h / 2, 0]} scale={[r * 2, h, r * 2]} castShadow />
      <mesh geometry={GEO.box} material={mat(c)} position={[0, h + 0.12, 0]} scale={[r * 2.6, 0.24, r * 2.6]} castShadow />
      <mesh geometry={GEO.box} material={mat(c)} position={[0, 0.1, 0]} scale={[r * 2.6, 0.2, r * 2.6]} />
    </group>
  )
}

/** A colonnade along x, centred at p. */
export function Colonnade({ p, n, span, h, c }: { p: P3; n: number; span: number; h: number; c?: string }) {
  const out: ReactNode[] = []
  for (let k = 0; k < n; k++) out.push(<Column key={k} p={[p[0] - span / 2 + (span * k) / Math.max(1, n - 1), p[1], p[2]]} h={h} c={c} />)
  return <>{out}</>
}

export function Steps({ p, w, d, n = 3, c = C.stone }: { p: P3; w: number; d: number; n?: number; c?: string }) {
  const out: ReactNode[] = []
  for (let k = 0; k < n; k++) out.push(<Block key={k} p={[p[0], p[1] + 0.12 + k * 0.24, p[2] - k * (d / n / 2)]} s={[w - k * 0.4, 0.24, d - k * (d / n)]} c={c} />)
  return <>{out}</>
}

/** Windows on one face: dark insets in a row. */
export function Windows({ p, n, span, y, face = 1, c = '#3A3226', w = 0.55, h = 0.8 }: { p: P3; n: number; span: number; y: number; face?: 1 | -1; c?: string; w?: number; h?: number }) {
  const out: ReactNode[] = []
  for (let k = 0; k < n; k++) {
    const x = n === 1 ? 0 : -span / 2 + (span * k) / (n - 1)
    out.push(<mesh key={k} geometry={GEO.box} material={mat(c)} position={[p[0] + x, p[1] + y, p[2] + face * 0.02]} scale={[w, h, 0.08]} />)
  }
  return <>{out}</>
}

export function Door({ p, w = 1.3, h = 2.1, open = false, r = 0 }: { p: P3; w?: number; h?: number; open?: boolean; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh geometry={GEO.box} material={mat(open ? '#1E1A14' : C.woodDark)} position={[0, h / 2, 0.03]} scale={[w, h, 0.1]} />
      {!open && <mesh geometry={GEO.box} material={mat(C.gold, { rough: 0.5, metal: 0.4 })} position={[w * 0.3, h * 0.48, 0.1]} scale={[0.12, 0.12, 0.06]} />}
    </group>
  )
}

export function Flag({ p, c = C.forest, h = 4 }: { p: P3; c?: string; h?: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 2 + p[0]) * 0.25
  })
  return (
    <group position={p}>
      <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[0, h / 2, 0]} scale={[0.1, h, 0.1]} castShadow />
      <mesh ref={ref} position={[0, h - 0.55, 0]}>
        <mesh geometry={GEO.box} material={mat(c)} position={[0.6, 0, 0]} scale={[1.2, 0.8, 0.04]} castShadow />
      </mesh>
    </group>
  )
}

export function Banner({ p, c, r = 0, h = 2.2 }: { p: P3; c: string; r?: number; h?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh geometry={GEO.box} material={mat(c)} position={[0, -h / 2, 0]} scale={[0.9, h, 0.05]} />
      <mesh geometry={GEO.box} material={mat(C.gold)} position={[0, 0, 0]} scale={[1.1, 0.08, 0.08]} />
    </group>
  )
}

/* ---------- vegetation and furniture ---------- */

export function Olive({ p, rot = 0, s = 1 }: { p: P3; rot?: number; s?: number }) {
  return (
    <group position={p} rotation={[0, rot, 0]} scale={s}>
      <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[0, 0.8, 0]} scale={[0.32, 1.6, 0.32]} rotation={[0, 0, 0.12]} castShadow />
      <mesh geometry={GEO.ico} material={mat(C.olive)} position={[0.1, 2.1, 0]} scale={[2.6, 1.6, 2.4]} castShadow />
      <mesh geometry={GEO.ico} material={mat(C.oliveDark)} position={[-0.6, 1.8, 0.5]} scale={[1.6, 1.1, 1.5]} castShadow />
    </group>
  )
}

export function Cypress({ p, s = 1 }: { p: P3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[0, 0.3, 0]} scale={[0.25, 0.6, 0.25]} />
      <mesh geometry={GEO.cone8} material={mat(C.cypress)} position={[0, 2.6, 0]} scale={[1.3, 4.8, 1.3]} castShadow />
    </group>
  )
}

export function Lamp({ p, lit }: { p: P3; lit: boolean }) {
  return (
    <group position={p}>
      <mesh geometry={GEO.cyl8} material={mat(C.ink)} position={[0, 1.4, 0]} scale={[0.12, 2.8, 0.12]} />
      <mesh geometry={GEO.box} material={mat(lit ? '#F3C772' : '#5A4A30', { emissive: lit ? '#E8A94A' : undefined })} position={[0, 2.95, 0]} scale={[0.4, 0.45, 0.4]} />
      <mesh geometry={GEO.cone4} material={mat(C.ink)} position={[0, 3.3, 0]} scale={[0.6, 0.3, 0.6]} />
    </group>
  )
}

export function Crates({ p, rot = 0 }: { p: P3; rot?: number }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Block p={[0, 0.4, 0]} s={[0.9, 0.8, 0.9]} c={C.wood} />
      <Block p={[0.95, 0.35, 0.2]} s={[0.7, 0.7, 0.7]} c={C.woodDark} />
      <Block p={[0.3, 1.1, 0.1]} s={[0.6, 0.6, 0.6]} c={C.wood} />
      <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[-0.9, 0.45, 0.3]} scale={[0.8, 0.9, 0.8]} castShadow />
    </group>
  )
}

export function Cart({ p, rot = 0, load = true }: { p: P3; rot?: number; load?: boolean }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Block p={[0, 0.75, 0]} s={[2.2, 0.25, 1.3]} c={C.wood} />
      <Block p={[0, 1.05, 0.62]} s={[2.2, 0.4, 0.08]} c={C.woodDark} />
      <Block p={[0, 1.05, -0.62]} s={[2.2, 0.4, 0.08]} c={C.woodDark} />
      {[-0.7, 0.7].map((x) =>
        [-0.75, 0.75].map((z) => (
          <mesh key={`${x}${z}`} geometry={GEO.cyl12} material={mat(C.woodDark)} position={[x, 0.45, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 0.12, 0.9]} castShadow />
        )),
      )}
      <Block p={[1.6, 0.8, 0]} s={[1.2, 0.08, 0.08]} c={C.woodDark} />
      {load && (
        <>
          <mesh geometry={GEO.ico} material={mat('#D9C38A')} position={[-0.4, 1.2, 0]} scale={[0.9, 0.6, 0.8]} castShadow />
          <mesh geometry={GEO.ico} material={mat('#CDB57A')} position={[0.4, 1.2, 0.1]} scale={[0.9, 0.6, 0.8]} castShadow />
        </>
      )}
    </group>
  )
}

/** Grows a structure out of the ground when it first appears or changes form. */
export function Rise({ children, still }: { children: ReactNode; still?: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const t = useRef(still ? 1 : 0)
  useFrame((_, dt) => {
    if (!ref.current) return
    if (t.current < 1) {
      t.current = Math.min(1, t.current + dt * 0.9)
      const e = 1 - Math.pow(1 - t.current, 3)
      ref.current.scale.set(1, Math.max(0.001, e), 1)
    }
  })
  return (
    <group ref={ref} scale={[1, still ? 1 : 0.001, 1]}>
      {children}
    </group>
  )
}

/** Simple clickable halo ring for highlighting a place. */
export function Halo({ p, r, c = C.goldBright }: { p: P3; r: number; c?: string }) {
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.RingGeometry(r * 0.92, r, 48).rotateX(-Math.PI / 2), [r])
  useFrame(({ clock }) => {
    if (ref.current) (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.45 + Math.sin(clock.elapsedTime * 3) * 0.25
  })
  return (
    <mesh ref={ref} geometry={geo} position={[p[0], p[1] + 0.06, p[2]]}>
      <meshBasicMaterial color={c} transparent opacity={0.6} depthWrite={false} />
    </mesh>
  )
}
