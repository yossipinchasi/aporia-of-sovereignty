/**
 * A person, built from simple solids and animated procedurally:
 * idle breathing, walking and running gaits, and a talking gesture.
 */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { C, GEO, mat } from './art'

export interface Look {
  skin: string
  hair: string
  tunic: string
  legs: string
  trim?: string
  cloak?: string
  hat?: 'none' | 'cap' | 'hood' | 'brim' | 'coif' | 'helm'
  hatColor?: string
  long?: boolean // long robe instead of tunic and hose
  beard?: boolean
  satchel?: boolean
  staff?: boolean
  height?: number
}

export interface Motion {
  /** current ground speed in units/s */
  speed: number
  /** gesture amount 0..1, e.g. while talking */
  talk: number
}

export const SKINS = ['#E6C3A1', '#D2A57E', '#B98560', '#8E5F40', '#F0D2B6']
export const HAIRS = ['#2B2119', '#4A3523', '#6E4B2C', '#A08865', '#CFC6B8', '#1B1612']

export function Person({ look, motion, selected }: { look: Look; motion: React.RefObject<Motion>; selected?: boolean }) {
  const root = useRef<THREE.Group>(null)
  const legL = useRef<THREE.Group>(null)
  const legR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const phase = useRef(Math.random() * 10)
  useFrame((_, dt) => {
    const m = motion.current
    const sp = m?.speed ?? 0
    const run = Math.min(1, Math.max(0, (sp - 4) / 4))
    phase.current += dt * (sp > 0.1 ? 3 + sp * 1.25 : 1.6)
    const ph = phase.current
    const amp = sp > 0.1 ? Math.min(1, sp / 3.2) * (0.62 + run * 0.35) : 0
    if (legL.current && legR.current) {
      legL.current.rotation.x = Math.sin(ph) * amp
      legR.current.rotation.x = -Math.sin(ph) * amp
    }
    const talk = m?.talk ?? 0
    if (armL.current && armR.current) {
      armL.current.rotation.x = -Math.sin(ph) * amp * 0.9
      armR.current.rotation.x = Math.sin(ph) * amp * 0.9 - talk * (0.7 + Math.sin(ph * 1.7) * 0.35)
      armR.current.rotation.z = -talk * 0.25
      armL.current.rotation.z = 0.06
    }
    if (body.current) {
      body.current.position.y = sp > 0.1 ? Math.abs(Math.sin(ph)) * 0.07 * (1 + run) : Math.sin(ph * 0.8) * 0.012
      body.current.rotation.x = run * 0.18
    }
  })
  const h = look.height ?? 1
  const hipY = 0.92
  return (
    <group ref={root} scale={[h, h, h]}>
      {/* shadow blob for readability from above */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.45, 16]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[0.55, 0.68, 32]} />
          <meshBasicMaterial color={C.goldBright} transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}
      <group ref={body}>
        {/* legs */}
        {[
          [legL, -0.14],
          [legR, 0.14],
        ].map(([ref, x]) => (
          <group key={String(x)} ref={ref as React.RefObject<THREE.Group>} position={[x as number, hipY, 0]}>
            <mesh geometry={GEO.cyl8} material={mat(look.legs)} position={[0, -0.42, 0]} scale={[0.17, 0.84, 0.17]} castShadow />
            <mesh geometry={GEO.box} material={mat('#3B2C1E')} position={[0, -0.86, 0.05]} scale={[0.17, 0.1, 0.28]} castShadow />
          </group>
        ))}
        {/* torso and skirt */}
        {look.long ? (
          <mesh geometry={GEO.cone8} material={mat(look.tunic)} position={[0, 0.78, 0]} scale={[0.82, 1.3, 0.7]} castShadow />
        ) : (
          <mesh geometry={GEO.cone8} material={mat(look.tunic)} position={[0, 0.98, 0]} scale={[0.66, 0.55, 0.56]} castShadow />
        )}
        <mesh geometry={GEO.cyl8} material={mat(look.tunic)} position={[0, 1.3, 0]} scale={[0.46, 0.62, 0.34]} castShadow />
        {look.trim && <mesh geometry={GEO.cyl8} material={mat(look.trim)} position={[0, 1.05, 0]} scale={[0.48, 0.07, 0.36]} />}
        {look.cloak && <mesh geometry={GEO.box} material={mat(look.cloak)} position={[0, 1.08, -0.2]} rotation={[0.08, 0, 0]} scale={[0.56, 1.05, 0.06]} castShadow />}
        {look.satchel && <mesh geometry={GEO.box} material={mat(C.wood)} position={[0.3, 1.02, 0.08]} scale={[0.12, 0.26, 0.3]} />}
        {/* arms */}
        {[
          [armL, -0.3],
          [armR, 0.3],
        ].map(([ref, x]) => (
          <group key={String(x)} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 1.56, 0]}>
            <mesh geometry={GEO.cyl8} material={mat(look.tunic)} position={[0, -0.28, 0]} scale={[0.13, 0.56, 0.13]} castShadow />
            <mesh geometry={GEO.sphere} material={mat(look.skin)} position={[0, -0.6, 0]} scale={[0.12, 0.12, 0.12]} />
            {look.staff && x === 0.3 && <mesh geometry={GEO.cyl8} material={mat(C.woodDark)} position={[0, -0.6, 0.05]} scale={[0.06, 1.9, 0.06]} />}
          </group>
        ))}
        {/* head */}
        <mesh geometry={GEO.cyl8} material={mat(look.skin)} position={[0, 1.66, 0]} scale={[0.14, 0.12, 0.14]} />
        <mesh geometry={GEO.ico1} material={mat(look.skin)} position={[0, 1.86, 0]} scale={[0.34, 0.38, 0.34]} castShadow />
        <mesh geometry={GEO.box} material={mat('#2A211A')} position={[-0.07, 1.89, 0.165]} scale={[0.035, 0.035, 0.02]} />
        <mesh geometry={GEO.box} material={mat('#2A211A')} position={[0.07, 1.89, 0.165]} scale={[0.035, 0.035, 0.02]} />
        {look.beard && <mesh geometry={GEO.ico} material={mat(look.hair)} position={[0, 1.74, 0.1]} scale={[0.27, 0.2, 0.18]} />}
        {/* hair or hat */}
        {(!look.hat || look.hat === 'none') && <mesh geometry={GEO.ico1} material={mat(look.hair)} position={[0, 1.95, -0.03]} scale={[0.36, 0.28, 0.36]} />}
        {look.hat === 'cap' && <mesh geometry={GEO.cyl8} material={mat(look.hatColor ?? C.terracotta)} position={[0, 2.03, 0]} scale={[0.37, 0.16, 0.37]} />}
        {look.hat === 'coif' && <mesh geometry={GEO.ico1} material={mat(look.hatColor ?? C.paper)} position={[0, 1.93, -0.02]} scale={[0.38, 0.33, 0.38]} />}
        {look.hat === 'hood' && <mesh geometry={GEO.cone8} material={mat(look.hatColor ?? look.cloak ?? C.forest)} position={[0, 2.0, -0.04]} scale={[0.44, 0.48, 0.44]} />}
        {look.hat === 'helm' && <mesh geometry={GEO.ico1} material={mat('#8F918C', { rough: 0.5, metal: 0.5 })} position={[0, 1.97, 0]} scale={[0.39, 0.3, 0.39]} />}
        {look.hat === 'brim' && (
          <>
            <mesh geometry={GEO.cyl12} material={mat(look.hatColor ?? C.ink)} position={[0, 2.03, 0]} scale={[0.62, 0.04, 0.62]} />
            <mesh geometry={GEO.cyl12} material={mat(look.hatColor ?? C.ink)} position={[0, 2.12, 0]} scale={[0.34, 0.2, 0.34]} />
          </>
        )}
      </group>
    </group>
  )
}

/** A few ready-made looks for the crowd. */
export function crowdLook(seed: number): Look {
  const r = (k: number) => ((Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1
  const tunics = [C.cloth2, '#C9B38A', '#8C6B4A', '#6F7A5A', C.cloth1, '#9E8E74', '#5E6A6E', '#B89C70']
  const legs = ['#5A4A38', '#4C4A40', '#6A5A44', '#3E3A34']
  const hats: Look['hat'][] = ['none', 'none', 'cap', 'coif', 'none', 'brim', 'hood']
  return {
    skin: SKINS[Math.floor(r(1) * SKINS.length)],
    hair: HAIRS[Math.floor(r(2) * HAIRS.length)],
    tunic: tunics[Math.floor(r(3) * tunics.length)],
    legs: legs[Math.floor(r(4) * legs.length)],
    hat: hats[Math.floor(r(5) * hats.length)],
    hatColor: [C.terracotta, C.paper, C.forestLight, '#8C6B4A'][Math.floor(r(6) * 4)],
    long: r(7) < 0.35,
    beard: r(8) < 0.25,
    height: 0.92 + r(9) * 0.14,
  }
}
