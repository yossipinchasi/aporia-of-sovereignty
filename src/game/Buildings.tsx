/**
 * The institutions as buildings. Each one's form follows from the founder's
 * choices, so the city itself records the constitution: a sealed archive has
 * a barred door, a Protector builds a citadel, an independent Tribunal stands
 * apart on its own steps.
 */
import { useMemo, type ReactNode } from 'react'
import type { GameState } from '../sim/types'
import { Banner, Block, C, Colonnade, Column, Door, Flag, Gable, Lamp, Pyramid, Rise, Steps, Windows, mat, GEO, Cart } from './art'
import { marketStalls, PLACES } from './layout'

const era = (s: GameState) => (s.phase === 'founder' ? s.founder.act : 4)

function hasAssemblySquare(s: GameState): boolean {
  const i = s.inst
  return i.rule === 'assembly' || i.rule === 'mixed' || i.sovereign === 'council' || i.sovereign === 'league' || i.remedy === 'recall' || i.remedy === 'election'
}

/** Wrap a structure so it rises from the ground whenever its form changes. */
function Site({ sig, children, still }: { sig: string; children: ReactNode; still: boolean }) {
  return (
    <Rise key={sig} still={still}>
      {children}
    </Rise>
  )
}

function Plinth({ x, z, w, d, h = 0.5, c = C.stoneDark }: { x: number; z: number; w: number; d: number; h?: number; c?: string }) {
  return <Block p={[x, h / 2, z]} s={[w, h, d]} c={c} />
}

/* ---------- the Hall of government ---------- */

function Hall({ s }: { s: GameState }) {
  const i = s.inst
  const e = era(s)
  const { x, z } = PLACES.hall.rect!
  const fz = z + 4.5 // front face
  if (i.sovereign && e >= 2) {
    if (i.sovereign === 'protector')
      return (
        <group>
          <Plinth x={x} z={z} w={15} d={9} h={0.8} />
          <Block p={[x - 2, 3.4, z]} s={[10, 5.2, 7.5]} c={C.stoneDark} />
          <Block p={[x - 2, 6.3, z]} s={[10.4, 0.6, 7.9]} c={C.stoneShade} />
          {[-6.5, -4.5, -2.5, -0.5, 1.5, 2.5].map((dx) => (
            <Block key={dx} p={[x + dx, 6.9, z + 3.8]} s={[0.8, 0.7, 0.4]} c={C.stoneShade} />
          ))}
          <Block p={[x + 5, 5.5, z - 0.5]} s={[4, 10, 4]} c={C.stone} />
          <Pyramid p={[x + 5, 10.5, z - 0.5]} s={[5, 3, 5]} c={C.forest} />
          <Windows p={[x - 2, 0.8, fz - 0.7]} n={4} span={7} y={3.4} w={0.45} h={1.1} />
          <Windows p={[x + 5, 0.8, z + 1.5]} n={1} span={0} y={7.5} />
          <Door p={[x - 2, 0.8, fz - 0.75]} w={2} h={2.8} />
          <Flag p={[x + 5, 13.4, z - 0.5]} c={C.forest} h={4} />
          <Banner p={[x - 5, 5.6, fz - 0.65]} c={C.forest} />
          <Banner p={[x + 1, 5.6, fz - 0.65]} c={C.forest} />
          <Steps p={[x - 2, 0, fz + 0.9]} w={5} d={1.8} />
        </group>
      )
    if (i.sovereign === 'council')
      return (
        <group>
          <Plinth x={x} z={z} w={15.5} d={9} h={0.8} />
          <Block p={[x, 3.2, z]} s={[14, 4.8, 7.5]} c={C.plaster} />
          <Gable p={[x, 5.6, z]} s={[14.6, 2.6, 8.1]} c={C.terracotta} r={0} />
          <Windows p={[x, 0.8, fz - 0.7]} n={9} span={12} y={3.2} w={0.5} h={1.3} />
          <Door p={[x, 0.8, fz - 0.75]} w={2} h={2.8} open />
          <Flag p={[x, 8.2, z]} c={C.gold} h={4} />
          <Steps p={[x, 0, fz + 0.9]} w={8} d={1.8} />
        </group>
      )
    return (
      <group>
        <Plinth x={x} z={z} w={15} d={9} h={0.6} />
        {[
          [-4.5, 1.5, C.forest],
          [4.5, 1.5, C.terracotta],
          [0, -2, C.gold],
        ].map(([dx, dz, c]) => (
          <group key={String(dx)}>
            <Block p={[x + (dx as number), 2.4, z + (dz as number)]} s={[5, 3.6, 4.6]} c={C.plaster} />
            <Gable p={[x + (dx as number), 4.2, z + (dz as number)]} s={[5.4, 1.8, 5]} c={C.terracotta} />
            <Door p={[x + (dx as number), 0.6, z + (dz as number) + 2.32]} open />
            <Flag p={[x + (dx as number) + 1.8, 6, z + (dz as number)]} c={c as string} h={2.6} />
          </group>
        ))}
      </group>
    )
  }
  if (i.rule === 'guardians')
    return (
      <group>
        <Plinth x={x} z={z} w={14} d={8} h={0.6} />
        <Block p={[x - 1.5, 2.6, z]} s={[9.5, 4, 7]} c={C.stone} />
        <Gable p={[x - 1.5, 4.6, z]} s={[10, 1.8, 7.4]} c={C.roofOld} />
        <Block p={[x + 4.6, 4.6, z - 0.5]} s={[3, 8, 3]} c={C.stoneLight} />
        <Pyramid p={[x + 4.6, 8.6, z - 0.5]} s={[3.8, 2.4, 3.8]} c={C.roofOld} />
        <Windows p={[x - 1.5, 0.6, fz - 1]} n={4} span={6.4} y={2.2} />
        <Windows p={[x + 4.6, 0.6, z + 1.02]} n={1} span={0} y={6} />
        <Door p={[x - 1.5, 0.6, fz - 1]} w={1.6} />
        <Steps p={[x - 1.5, 0, fz + 0.1]} w={4} d={1.4} n={2} />
      </group>
    )
  if (i.rule === 'elders')
    return (
      <group>
        <Plinth x={x} z={z} w={15} d={8} h={0.7} />
        <Block p={[x, 2.2, z - 1.6]} s={[13, 2.8, 4]} c={C.plasterWarm} />
        <Colonnade p={[x, 0.7, z + 2.2]} n={8} span={13} h={3} />
        <Block p={[x, 4, z]} s={[14.6, 0.5, 8]} c={C.stone} />
        <Door p={[x, 0.7, z + 0.42]} />
        <Steps p={[x, 0, fz + 0.4]} w={14} d={1.4} n={2} />
      </group>
    )
  if (i.rule === 'assembly')
    return (
      <group>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} geometry={GEO.cyl12} material={mat(k % 2 ? C.stone : C.stoneDark)} position={[x, 0.2 + k * 0.4, z - 0.5 - k * 0.4]} scale={[14 - k * 0.2, 0.4, 8 - k * 0.6]} receiveShadow castShadow />
        ))}
        <Block p={[x, 2, z - 2.8]} s={[1.6, 0.4, 1]} c={C.stoneLight} />
        <Flag p={[x, 0.5, z + 2]} c={C.terracotta} h={5} />
      </group>
    )
  if (i.rule === 'mixed')
    return (
      <group>
        <Plinth x={x} z={z} w={14} d={8.6} h={0.8} />
        <Block p={[x, 2.8, z - 0.8]} s={[11, 4, 6]} c={C.stoneLight} />
        <Colonnade p={[x, 0.8, z + 3.3]} n={6} span={11.5} h={3.8} />
        <Block p={[x, 4.95, z]} s={[13, 0.5, 8.4]} c={C.stone} />
        <Gable p={[x, 5.2, z]} s={[13.2, 2, 8.6]} c={C.terracotta} />
        <Door p={[x, 0.8, z + 2.22]} w={1.8} h={2.6} open />
        <Steps p={[x, 0, fz + 0.4]} w={10} d={1.6} />
      </group>
    )
  // before the first decision: a speaker's stone and a pole
  return (
    <group>
      <mesh geometry={GEO.cyl12} material={mat(C.stoneDark)} position={[x, 0.3, z + 2]} scale={[5, 0.6, 5]} receiveShadow castShadow />
      <Block p={[x, 0.9, z + 2]} s={[1.6, 0.6, 1]} c={C.stone} />
      <Flag p={[x - 3, 0, z + 1]} c={C.paper} h={5} />
      <Block p={[x + 3, 0.6, z - 1]} s={[4, 1.2, 1]} c={C.woodDark} />
    </group>
  )
}

/* ---------- Academy and the Flood-Stones ---------- */

function Academy({ s }: { s: GameState }) {
  const i = s.inst
  const { x, z } = PLACES.academy.rect!
  const fz = z + 4.5
  if (!i.academy)
    return (
      <group>
        <Plinth x={x} z={z} w={10} d={7} h={0.3} c={C.stone} />
        <Block p={[x - 2, 1.8, z]} s={[5, 3, 5]} c={C.plasterWarm} />
        <Gable p={[x - 2, 3.3, z]} s={[5.4, 1.6, 5.4]} c={C.roofOld} />
        <Door p={[x - 2, 0.3, z + 2.52]} />
        <Block p={[x + 3, 0.5, z + 1]} s={[3, 1, 0.6]} c={C.wood} />
      </group>
    )
  if (i.academy === 'civic')
    return (
      <group>
        <Plinth x={x} z={z} w={14} d={9} />
        <Block p={[x, 2.6, z - 0.5]} s={[12.5, 4.2, 7]} c={C.plasterWarm} />
        <Gable p={[x, 4.7, z - 0.5]} s={[13, 2.2, 7.5]} c={C.terracotta} />
        <Block p={[x, 7, z + 2.4]} s={[1.6, 2.4, 1.6]} c={C.stoneLight} />
        <Pyramid p={[x, 8.2, z + 2.4]} s={[2.2, 1.4, 2.2]} c={C.terracottaDark} />
        <mesh geometry={GEO.cone8} material={mat(C.gold, { rough: 0.4, metal: 0.5 })} position={[x, 6.6, z + 2.4]} scale={[0.9, 0.9, 0.9]} />
        <Windows p={[x, 0.5, fz - 1.48]} n={6} span={10} y={2.4} />
        <Door p={[x, 0.5, fz - 1.48]} w={1.6} open />
        <Banner p={[x - 3, 4, fz - 1.4]} c={C.forest} />
        <Banner p={[x + 3, 4, fz - 1.4]} c={C.forest} />
      </group>
    )
  if (i.academy === 'open')
    return (
      <group>
        <Plinth x={x} z={z} w={14} d={9} h={0.4} />
        <Block p={[x, 2.2, z - 2.5]} s={[13, 3.6, 3]} c={C.stoneLight} />
        <Colonnade p={[x, 0.4, z + 0.5]} n={7} span={12.4} h={3.4} />
        <Block p={[x, 4.05, z - 0.8]} s={[13.6, 0.35, 6]} c={C.stone} />
        <Gable p={[x, 4.2, z - 0.8]} s={[13.6, 1.3, 6]} c={C.terracotta} />
        <Block p={[x - 8.5, 1.6, z + 2]} s={[3, 3.2, 3]} c={C.plasterRose} />
        <Gable p={[x - 8.5, 3.2, z + 2]} s={[3.3, 1.2, 3.3]} c={C.roofOld} />
        <Door p={[x - 8.5, 0, z + 3.52]} open />
        {[-3, 0, 3].map((dx) => (
          <Block key={dx} p={[x + dx, 0.75, z + 3.4]} s={[1.6, 0.7, 0.5]} c={C.wood} />
        ))}
      </group>
    )
  // disputation: two facing halls with a small theatre between them
  return (
    <group>
      <Plinth x={x} z={z} w={14} d={9} h={0.4} />
      {[-4.6, 4.6].map((dx) => (
        <group key={dx}>
          <Block p={[x + dx, 2.4, z - 1]} s={[4.6, 4, 6]} c={dx < 0 ? C.plasterWarm : C.plasterRose} />
          <Gable p={[x + dx, 4.4, z - 1]} s={[5, 1.8, 6.4]} c={C.terracotta} r={Math.PI / 2} />
          <Door p={[x + dx - Math.sign(dx) * 2.32, 0.4, z - 1]} r={-Math.sign(dx) * (Math.PI / 2)} open />
        </group>
      ))}
      {[0, 1, 2].map((k) => (
        <mesh key={k} geometry={GEO.cyl12} material={mat(C.stone)} position={[x, 0.5 + k * 0.3, z - 0.5 - k * 0.35]} scale={[4.4 - k * 0.6, 0.3, 4 - k * 0.6]} castShadow receiveShadow />
      ))}
      <Flag p={[x - 4.6, 6.2, z - 1]} c={C.forest} h={2} />
      <Flag p={[x + 4.6, 6.2, z - 1]} c={C.terracotta} h={2} />
    </group>
  )
}

function FloodStones({ s }: { s: GameState }) {
  const st = s.inst.story
  if (!st || st === 'shelved') return null
  const [x, z] = [-22, -17.5]
  const heights = [2.6, 2, 1.6, 1.2]
  const colors = [C.goldBright, '#B7B9B6', '#A66B45', '#8E7A62'] // gold, silver, bronze, clay
  return (
    <group>
      <Block p={[x, 0.2, z]} s={[4.6, 0.4, 2.6]} c={C.stoneDark} />
      {heights.map((h, k) => (
        <mesh key={k} geometry={GEO.ico} material={mat(colors[k], { rough: k === 0 ? 0.5 : 0.85, metal: k === 0 ? 0.3 : 0 })} position={[x - 1.5 + k, 0.4 + h / 2, z]} scale={[0.9, h, 0.8]} castShadow />
      ))}
      {st === 'framed' && <Block p={[x, 0.7, z + 1.5]} s={[1.8, 0.9, 0.15]} c={C.stoneLight} />}
      {st === 'sacred' && (
        <>
          <Lamp p={[x - 2.8, 0, z + 0.8]} lit />
          <Lamp p={[x + 2.8, 0, z + 0.8]} lit />
        </>
      )}
      {st === 'open' && <Block p={[x + 2.6, 0.55, z + 1.2]} s={[1.2, 0.8, 0.8]} c={C.wood} />}
    </group>
  )
}

/* ---------- Granary ---------- */

function Granary({ s }: { s: GameState }) {
  const g = s.inst.granary
  const { x, z } = PLACES.granary.rect!
  const winter = s.phase === 'founder' && s.founder.act === 2
  return (
    <group>
      <Plinth x={x} z={z} w={9} d={7} h={0.9} c={C.stoneShade} />
      <Block p={[x, 2.9, z]} s={[8, 3.2, 6]} c={C.wood} />
      <Gable p={[x, 4.5, z]} s={[8.6, 2.2, 6.6]} c={C.roofOld} />
      <mesh geometry={GEO.cyl12} material={mat(C.plasterWarm)} position={[x - 5.2, 2.6, z - 1.5]} scale={[2.8, 5.2, 2.8]} castShadow />
      <mesh geometry={GEO.cone8} material={mat(C.terracotta)} position={[x - 5.2, 5.9, z - 1.5]} scale={[3.2, 1.4, 3.2]} castShadow />
      <Door p={[x, 0.9, z + 3.02]} w={2.4} h={2.4} open={g === 'disclosed' || winter} />
      {g === 'managed' && <Block p={[x, 2.1, z + 3.1]} s={[2.8, 0.18, 0.12]} c={C.ink} />}
      <Cart p={[x + 6, 0, z + 2]} rot={0.4} />
    </group>
  )
}

/* ---------- Market ---------- */

function Market({ s }: { s: GameState }) {
  const stalls = marketStalls(s)
  const cloths = [C.cloth1, C.cloth2, C.cloth3, C.cloth4]
  return (
    <group>
      {stalls.map((st, k) => {
        const rot = Math.atan2(st.x - 22, st.z + 17)
        return (
          <group key={k} position={[st.x, 0, st.z]} rotation={[0, rot, 0]}>
            <Block p={[0, 0.5, 0]} s={[2.2, 1, 1.2]} c={C.wood} />
            {[-1, 1].map((sx) => (
              <Block key={sx} p={[sx * 1.05, 1.25, 0.55]} s={[0.1, 2.5, 0.1]} c={C.woodDark} />
            ))}
            <mesh geometry={GEO.box} material={mat(cloths[k % 4])} position={[0, 2.5, 0.2]} rotation={[0.35, 0, 0]} scale={[2.6, 0.06, 1.8]} castShadow />
            <mesh geometry={GEO.ico} material={mat(k % 3 ? '#C79A4A' : '#8DA04F')} position={[-0.5, 1.15, 0]} scale={[0.5, 0.3, 0.4]} />
            <mesh geometry={GEO.ico} material={mat(k % 2 ? '#B35C3C' : '#D9C38A')} position={[0.5, 1.15, 0.1]} scale={[0.5, 0.3, 0.4]} />
          </group>
        )
      })}
      <mesh geometry={GEO.cyl12} material={mat(C.stone)} position={[22, 0.4, -17]} scale={[2.6, 0.8, 2.6]} castShadow receiveShadow />
      <mesh geometry={GEO.cyl8} material={mat(C.stoneLight)} position={[22, 1.6, -17]} scale={[0.5, 2, 0.5]} />
    </group>
  )
}

/* ---------- Harbour ---------- */

function Harbour({ s }: { s: GameState }) {
  const ch = s.inst.charter
  const { x, z } = PLACES.harbour.rect!
  const banner = ch === 'houses' ? C.gold : ch === 'people' ? C.terracotta : C.forest
  return (
    <group>
      <Plinth x={x} z={z} w={8} d={7} h={0.4} />
      <Block p={[x, 2.4, z]} s={[7, 4, 6]} c={ch === 'houses' ? C.stoneLight : C.plasterWarm} />
      <Gable p={[x, 4.4, z]} s={[7.6, 2, 6.6]} c={C.terracotta} r={Math.PI / 2} />
      <Door p={[x - 3.52, 0.4, z]} r={-Math.PI / 2} open />
      <Windows p={[x, 0.4, z + 3.02]} n={3} span={4.4} y={2.4} />
      {ch && <Banner p={[x - 3.56, 4, z + 1.6]} c={banner} r={-Math.PI / 2} />}
      {ch && <Banner p={[x - 3.56, 4, z - 1.6]} c={banner} r={-Math.PI / 2} />}
      {ch === 'houses' && <Flag p={[x + 2, 6.4, z]} c={C.gold} h={3} />}
      {ch === 'people' && <Flag p={[x + 2, 6.4, z]} c={C.terracotta} h={3} />}
      {/* lighthouse at the end of the north pier */}
      <mesh geometry={GEO.cyl8} material={mat(C.stoneLight)} position={[73, 3.2, -10]} scale={[2, 6.4, 2]} castShadow />
      <mesh geometry={GEO.cyl8} material={mat('#F3C772', { emissive: '#E8A94A' })} position={[73, 7, -10]} scale={[1.3, 1.2, 1.3]} />
      <mesh geometry={GEO.cone8} material={mat(C.terracotta)} position={[73, 8.2, -10]} scale={[2, 1.2, 2]} />
    </group>
  )
}

/* ---------- House of Records and the press ---------- */

function Archive({ s }: { s: GameState }) {
  const r = s.inst.records
  const { x, z } = PLACES.archive.rect!
  const fz = z - 3.5 // faces north, to the square
  if (r === 'broadsheets')
    return (
      <group>
        <Plinth x={x} z={z} w={10} d={7} h={0.4} c={C.stoneShade} />
        <Block p={[x, 2, z]} s={[9, 3.2, 6]} c={C.stoneShade} />
        <Gable p={[x, 3.6, z]} s={[9.4, 1.6, 6.4]} c={C.roofOld} />
        <Door p={[x, 0.4, fz + 0.48]} r={Math.PI} />
        <Block p={[x - 2.8, 2.2, fz + 0.45]} s={[1.6, 1.2, 0.08]} c={C.woodDark} />
      </group>
    )
  return (
    <group>
      <Plinth x={x} z={z} w={10} d={7} h={0.8} />
      <Block p={[x, 3, z + 0.6]} s={[9, 4.4, 5.2]} c={r === 'sealed' ? C.stoneDark : C.stoneLight} />
      <Block p={[x, 5.45, z + 0.6]} s={[9.6, 0.5, 5.8]} c={C.stone} />
      {r !== 'sealed' && <Colonnade p={[x, 0.8, fz + 1]} n={5} span={8} h={4.4} />}
      {r !== 'sealed' && <Gable p={[x, 5.7, z]} s={[9.8, 1.6, 7]} c={C.stone} />}
      {r === 'sealed' && (
        <>
          <Block p={[x, 6.2, z + 0.6]} s={[9.6, 1, 5.8]} c={C.stoneShade} />
          {[-3, -1, 1, 3].map((dx) => (
            <Block key={dx} p={[x + dx, 0.8 + 2.6, fz + 1.18]} s={[0.12, 4.8, 0.12]} c={C.ink} />
          ))}
        </>
      )}
      <Door p={[x, 0.8, fz + 1.18]} r={Math.PI} w={2} h={3} open={r === 'open'} />
      {r === 'state' && <Block p={[x + 2.4, 2, fz + 1.1]} s={[1.2, 0.8, 0.1]} c={'#3A3226'} />}
      {r === 'sealed' && (
        <>
          <Block p={[x, 2.2, fz + 1.08]} s={[2.4, 0.16, 0.1]} c={C.ink} />
          <Block p={[x, 1.6, fz + 1.08]} s={[2.4, 0.16, 0.1]} c={C.ink} />
        </>
      )}
      <Steps p={[x, 0, fz - 0.2]} w={6} d={1.6} />
    </group>
  )
}

function Press({ s }: { s: GameState }) {
  const many = s.inst.records === 'broadsheets'
  const { x, z } = PLACES.press.rect!
  const one = (dx: number, dz: number, c: string, key: string) => (
    <group key={key}>
      <Block p={[x + dx, 2, z + dz]} s={[many ? 3.6 : 7, 3.6, many ? 4 : 5]} c={c} />
      <Gable p={[x + dx, 3.8, z + dz]} s={[many ? 4 : 7.4, 1.6, many ? 4.4 : 5.4]} c={C.terracotta} />
      <Door p={[x + dx, 0.2, z + dz - (many ? 2.02 : 2.52)]} r={Math.PI} open />
      <Block p={[x + dx + 1, 2.4, z + dz - (many ? 2.04 : 2.54)]} s={[1, 1.3, 0.05]} c={C.paper} />
    </group>
  )
  return (
    <group>
      {many ? [one(-2.2, 0, C.plasterWarm, 'a'), one(2.2, 0.6, C.plasterRose, 'b'), one(6.6, -0.4, C.plaster, 'c')] : one(0, 0, C.plaster, 'a')}
    </group>
  )
}

/* ---------- Watch, Tribunal, Assembly, walls ---------- */

function Watch({ s }: { s: GameState }) {
  const e = era(s)
  const { x, z } = PLACES.watch.rect!
  const standing = s.inst.emergency === 'standing' && e >= 4
  return (
    <group>
      <Plinth x={x} z={z} w={9} d={10} h={0.5} c={C.stoneShade} />
      <Block p={[x, 2.3, z]} s={[8, 3.6, 9]} c={C.stoneDark} />
      <Gable p={[x, 4.1, z]} s={[8.4, 1.6, 9.4]} c={C.roofOld} r={Math.PI / 2} />
      <Door p={[x + 4.02, 0.5, z]} r={Math.PI / 2} />
      {e >= 2 && (
        <>
          <Block p={[x - 2.5, 5, z - 3]} s={[3, 9, 3]} c={C.stoneDark} />
          {[-1, 0, 1].map((k) => (
            <Block key={k} p={[x - 2.5 + k, 9.8, z - 4.3]} s={[0.6, 0.7, 0.4]} c={C.stoneShade} />
          ))}
          <Flag p={[x - 2.5, 9.5, z - 3]} c={C.forest} h={3} />
        </>
      )}
      {standing && <mesh geometry={GEO.ico} material={mat('#E8A94A', { emissive: '#D2742F' })} position={[x - 2.5, 10.2, z - 3]} scale={[1, 1.2, 1]} />}
      <Lamp p={[x + 4.6, 0, z + 2.6]} lit={e >= 2} />
    </group>
  )
}

function Tribunal({ s }: { s: GameState }) {
  const c = s.inst.court
  const { x, z } = PLACES.tribunal.rect!
  if (!c || c === 'none')
    return (
      <group>
        <Plinth x={x} z={z} w={10} d={8} h={0.3} c={C.stoneShade} />
        {c === 'none' && (
          <>
            <Column p={[x - 3, 0.3, z - 2]} h={1.4} />
            <Column p={[x + 2, 0.3, z + 1]} h={0.9} />
            <Block p={[x, 0.6, z]} s={[2, 0.6, 1]} c={C.stoneDark} r={0.4} />
          </>
        )}
      </group>
    )
  if (c === 'subordinate')
    return (
      <group>
        <Plinth x={x} z={z} w={10} d={8} h={0.5} />
        <Block p={[x + 0.5, 2.3, z]} s={[8, 3.6, 7]} c={C.plaster} />
        <Gable p={[x + 0.5, 4.1, z]} s={[8.4, 1.6, 7.4]} c={C.terracotta} r={Math.PI / 2} />
        <Door p={[x - 3.52, 0.5, z]} r={-Math.PI / 2} />
        <Banner p={[x - 3.56, 3.8, z - 2]} c={s.inst.sovereign === 'protector' ? C.forest : C.gold} r={-Math.PI / 2} />
        <Banner p={[x - 3.56, 3.8, z + 2]} c={s.inst.sovereign === 'protector' ? C.forest : C.gold} r={-Math.PI / 2} />
      </group>
    )
  return (
    <group>
      <Plinth x={x} z={z} w={10} d={8} h={1.2} />
      <Block p={[x + 1.4, 3.4, z]} s={[6, 4.4, 6.4]} c={C.stoneLight} />
      <group position={[x - 3.4, 1.2, z]} rotation={[0, Math.PI / 2, 0]}>
        <Colonnade p={[0, 0, 0]} n={4} span={6} h={4.4} />
      </group>
      <Block p={[x, 5.9, z]} s={[9.2, 0.5, 7.4]} c={C.stone} />
      <Gable p={[x, 6.15, z]} s={[9.4, 1.8, 7.6]} c={C.stone} r={Math.PI / 2} />
      <Door p={[x - 1.62, 1.2, z]} r={-Math.PI / 2} h={2.8} open />
      <group position={[x - 5.4, 0, z]} rotation={[0, -Math.PI / 2, 0]}>
        <Steps p={[0, 0, 0]} w={7} d={1.6} n={4} />
      </group>
    </group>
  )
}

function Assembly({ s }: { s: GameState }) {
  const [x, z] = [2, 43]
  if (!hasAssemblySquare(s) && s.phase === 'founder')
    return <mesh geometry={GEO.cyl12} material={mat(C.stone)} position={[x, 0.08, z]} scale={[16, 0.16, 16]} receiveShadow />
  const suspended = s.phase !== 'founder' && s.inst.emergency === 'standing'
  return (
    <group>
      {[0, 1, 2].map((k) => (
        <mesh key={k} geometry={GEO.cyl12} material={mat(k % 2 ? C.stoneDark : C.stone)} position={[x, 0.1 + k * 0.22, z + 1 + k * 0.6]} scale={[18 - k * 2.4, 0.22, 16 - k * 2.6]} receiveShadow castShadow />
      ))}
      <Block p={[x, 0.9, z + 3]} s={[3, 1.2, 2]} c={C.stoneLight} />
      <Flag p={[x - 2, 0.7, z + 4]} c={C.terracotta} h={4} />
      {suspended &&
        [-5, -2, 1, 4, 7].map((dx) => (
          <group key={dx} position={[x + dx - 1, 0, z - 6.5]} rotation={[0, 0.3 * (dx % 2 ? 1 : -1), 0]}>
            <Block p={[0, 0.6, 0]} s={[2.4, 0.18, 0.18]} c={C.woodDark} />
            <Block p={[-0.9, 0.5, 0]} s={[0.15, 1, 0.8]} c={C.woodDark} />
            <Block p={[0.9, 0.5, 0]} s={[0.15, 1, 0.8]} c={C.woodDark} />
          </group>
        ))}
    </group>
  )
}

function HalHouse() {
  const { x, z } = PLACES.riverward.rect!
  return (
    <group>
      <Block p={[x, 1.7, z]} s={[6, 3.4, 5]} c={C.plasterRose} />
      <Gable p={[x, 3.4, z]} s={[6.4, 1.7, 5.4]} c={C.terracotta} />
      <Door p={[x, 0, z - 2.52]} r={Math.PI} />
      <Windows p={[x, 0, z - 2.5]} n={2} span={3.6} y={2} face={-1} />
      <Block p={[x - 3.6, 0.5, z - 1]} s={[1, 1, 3]} c={C.wood} />
    </group>
  )
}

function NoticeBoard({ s }: { s: GameState }) {
  const [x, z] = [-23, 38]
  const posted = s.phase !== 'founder'
  return (
    <group position={[x, 0, z]} rotation={[0, -0.5, 0]}>
      <Block p={[-0.9, 1.1, 0]} s={[0.15, 2.2, 0.15]} c={C.woodDark} />
      <Block p={[0.9, 1.1, 0]} s={[0.15, 2.2, 0.15]} c={C.woodDark} />
      <Block p={[0, 1.6, 0]} s={[2, 1.2, 0.1]} c={C.wood} />
      <Gable p={[0, 2.25, 0]} s={[2.3, 0.4, 0.4]} c={C.terracottaDark} />
      {posted && <Block p={[0, 1.6, 0.07]} s={[1, 0.9, 0.02]} c={C.paper} />}
      {posted && <mesh geometry={GEO.cyl12} material={mat(C.terracotta)} position={[0, 1.25, 0.09]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 0.04, 0.25]} />}
    </group>
  )
}

function Walls({ s }: { s: GameState }) {
  const e = era(s)
  const runs: [number, number, number, number][] = [
    [-90, -58, -20, -58],
    [-90, -58, -90, 10],
  ]
  const segs = useMemo(() => {
    const out: { x: number; z: number; len: number; rot: number }[] = []
    for (const [x0, z0, x1, z1] of runs) {
      const len = Math.hypot(x1 - x0, z1 - z0)
      const n = Math.ceil(len / 10)
      for (let k = 0; k < n; k++) {
        const t0 = k / n
        const t1 = (k + 1) / n
        out.push({ x: x0 + (x1 - x0) * ((t0 + t1) / 2), z: z0 + (z1 - z0) * ((t0 + t1) / 2), len: len / n, rot: Math.atan2(z1 - z0, x1 - x0) })
      }
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const { x, z } = PLACES.walls.rect!
  return (
    <group>
      {/* the gatehouse is always there */}
      <Block p={[x, 3, z]} s={[6, 6, 6]} c={C.stoneDark} />
      <Pyramid p={[x, 6, z]} s={[7, 2.4, 7]} c={C.roofOld} />
      <Door p={[x + 3.02, 0, z]} r={Math.PI / 2} w={2.2} h={3.2} open />
      {e >= 2 &&
        segs.map((g, k) => (
          <group key={k} position={[g.x, 0, g.z]} rotation={[0, -g.rot, 0]}>
            <Block p={[0, 2.2, 0]} s={[g.len, 4.4, 1.6]} c={C.stoneDark} />
            <Block p={[g.len / 2, 3, 0]} s={[2.4, 6, 2.4]} c={C.stoneShade} />
          </group>
        ))}
    </group>
  )
}

/* ---------- everything ---------- */

export function Institutions({ s, still }: { s: GameState; still: boolean }) {
  const i = s.inst
  const e = era(s)
  return (
    <group>
      <Site still={still} sig={`hall-${i.rule}-${e >= 2 ? i.sovereign : ''}`}>
        <Hall s={s} />
      </Site>
      <Site still={still} sig={`ac-${i.academy}`}>
        <Academy s={s} />
      </Site>
      <Site still={still} sig={`st-${i.story}`}>
        <FloodStones s={s} />
      </Site>
      <Site still={still} sig={`gr-${i.granary}`}>
        <Granary s={s} />
      </Site>
      <Market s={s} />
      <Site still={still} sig={`hb-${i.charter}`}>
        <Harbour s={s} />
      </Site>
      <Site still={still} sig={`ar-${i.records}`}>
        <Archive s={s} />
      </Site>
      <Site still={still} sig={`pr-${i.records === 'broadsheets'}`}>
        <Press s={s} />
      </Site>
      <Site still={still} sig={`wa-${e >= 2}-${e >= 4 && i.emergency}`}>
        <Watch s={s} />
      </Site>
      <Site still={still} sig={`tr-${i.court}`}>
        <Tribunal s={s} />
      </Site>
      <Site still={still} sig={`as-${hasAssemblySquare(s)}-${s.phase === 'founder'}`}>
        <Assembly s={s} />
      </Site>
      <HalHouse />
      <NoticeBoard s={s} />
      <Site still={still} sig={`wl-${e >= 2}`}>
        <Walls s={s} />
      </Site>
    </group>
  )
}
