/**
 * The city, drawn as an engraved oblique-projection map.
 * Every building is an institution, and its form follows the
 * institution's actual configuration in the simulation.
 */
import { useMemo, type JSX, type KeyboardEvent } from 'react'
import { mulberry32, subSeed } from '../sim/rng'
import type { GameState } from '../sim/types'

const INK = '#242824'
const PAPER = '#efe6d2'
const PAPER_D = '#e2d6bb'
const ROOF = '#c9b386'
const ROOF_D = '#b49c6c'
const TERRA = '#a35f4b'
const FOREST = '#183b32'
const GOLD = '#a78b55'

/* ---------- primitives ---------- */

interface BoxP {
  x: number
  y: number
  w: number
  h: number
  d?: number
  roof?: 'gable' | 'flat' | 'dome' | 'pyramid' | 'none'
  fill?: string
  roofFill?: string
  windows?: number
  columns?: number
  door?: 'open' | 'closed' | 'sealed' | 'none'
  rh?: number
}

function Box({ x, y, w, h, d = w * 0.55, roof = 'gable', fill = PAPER, roofFill = ROOF, windows = 0, columns = 0, door = 'none', rh }: BoxP) {
  const dx = d * 0.6
  const dy = d * 0.42
  const L = x - w / 2
  const R = x + w / 2
  const T = y - h
  const roofH = rh ?? Math.min(w * 0.45, 22)
  const sw = 0.9
  const parts: JSX.Element[] = []
  // side face (hatched)
  parts.push(<polygon key="side" points={`${R},${y} ${R + dx},${y - dy} ${R + dx},${T - dy} ${R},${T}`} fill={PAPER_D} stroke={INK} strokeWidth={sw} />)
  parts.push(<polygon key="sideh" points={`${R},${y} ${R + dx},${y - dy} ${R + dx},${T - dy} ${R},${T}`} fill="url(#hatch)" stroke="none" />)
  // front face
  parts.push(<rect key="front" x={L} y={T} width={w} height={h} fill={fill} stroke={INK} strokeWidth={sw} />)
  if (columns > 0) {
    for (let i = 0; i < columns; i++) {
      const cx = L + (w / (columns + 1)) * (i + 1)
      parts.push(<line key={'c' + i} x1={cx} y1={T + 3} x2={cx} y2={y} stroke={INK} strokeWidth={1.6} />)
    }
    parts.push(<line key="ent" x1={L} y1={T + 3} x2={R} y2={T + 3} stroke={INK} strokeWidth={0.8} />)
  }
  if (windows > 0) {
    const rows = h > 30 ? 2 : 1
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < windows; i++) {
        const wx = L + (w / (windows + 1)) * (i + 1)
        const wy = T + 5 + r * (h / rows)
        parts.push(<rect key={`w${r}-${i}`} x={wx - 1.6} y={wy} width={3.2} height={Math.min(7, h / rows - 6)} fill={INK} opacity={0.75} />)
      }
  }
  if (door !== 'none') {
    const dw = Math.min(10, w * 0.22)
    const dh = Math.min(14, h * 0.55)
    parts.push(<rect key="door" x={x - dw / 2} y={y - dh} width={dw} height={dh} fill={door === 'open' ? INK : PAPER_D} stroke={INK} strokeWidth={0.8} />)
    if (door === 'sealed') {
      parts.push(<line key="s1" x1={x - dw / 2 - 2} y1={y - dh} x2={x + dw / 2 + 2} y2={y} stroke={TERRA} strokeWidth={1.8} />)
      parts.push(<line key="s2" x1={x + dw / 2 + 2} y1={y - dh} x2={x - dw / 2 - 2} y2={y} stroke={TERRA} strokeWidth={1.8} />)
      parts.push(<circle key="s3" cx={x} cy={y - dh / 2} r={2.6} fill={TERRA} />)
    }
  }
  // roof
  if (roof === 'gable') {
    parts.push(<polygon key="rs" points={`${R},${T} ${x},${T - roofH} ${x + dx},${T - roofH - dy} ${R + dx},${T - dy}`} fill={ROOF_D} stroke={INK} strokeWidth={sw} />)
    parts.push(<polygon key="rf" points={`${L},${T} ${x},${T - roofH} ${R},${T}`} fill={roofFill} stroke={INK} strokeWidth={sw} />)
  } else if (roof === 'flat') {
    parts.push(<polygon key="rt" points={`${L},${T} ${R},${T} ${R + dx},${T - dy} ${L + dx},${T - dy}`} fill={roofFill} stroke={INK} strokeWidth={sw} />)
  } else if (roof === 'pyramid') {
    const ax = x + dx / 2
    const ay = T - dy / 2 - roofH
    parts.push(<polygon key="p1" points={`${L},${T} ${R},${T} ${ax},${ay}`} fill={roofFill} stroke={INK} strokeWidth={sw} />)
    parts.push(<polygon key="p2" points={`${R},${T} ${R + dx},${T - dy} ${ax},${ay}`} fill={ROOF_D} stroke={INK} strokeWidth={sw} />)
  } else if (roof === 'dome') {
    parts.push(<polygon key="rt" points={`${L},${T} ${R},${T} ${R + dx},${T - dy} ${L + dx},${T - dy}`} fill={roofFill} stroke={INK} strokeWidth={sw} />)
    const r = w * 0.34
    parts.push(<path key="dome" d={`M ${x + dx / 2 - r} ${T - dy / 2} A ${r} ${r * 0.95} 0 0 1 ${x + dx / 2 + r} ${T - dy / 2} Z`} fill={roofFill} stroke={INK} strokeWidth={sw} />)
    parts.push(<path key="domeh" d={`M ${x + dx / 2} ${T - dy / 2 - r * 0.95} A ${r} ${r * 0.95} 0 0 1 ${x + dx / 2 + r} ${T - dy / 2} L ${x + dx / 2} ${T - dy / 2} Z`} fill="url(#hatch)" />)
    parts.push(<line key="fin" x1={x + dx / 2} y1={T - dy / 2 - r * 0.95} x2={x + dx / 2} y2={T - dy / 2 - r * 0.95 - 8} stroke={INK} strokeWidth={1} />)
  }
  return <g>{parts}</g>
}

function Shadow({ x, y, w }: { x: number; y: number; w: number }) {
  return <ellipse cx={x + w * 0.15} cy={y + 2} rx={w * 0.75} ry={w * 0.18} fill={INK} opacity={0.08} />
}

function House({ x, y, s = 1, tone = 0 }: { x: number; y: number; s?: number; tone?: number }) {
  return <Box x={x} y={y} w={11 * s} h={8 * s} d={7 * s} roof="gable" fill={tone ? '#ece2cc' : PAPER} roofFill={tone ? TERRA : ROOF} rh={6 * s} />
}

function Flag({ x, y, color = TERRA }: { x: number; y: number; color?: string }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - 22} stroke={INK} strokeWidth={1} />
      <path d={`M ${x} ${y - 22} q 7 2 12 0 q -4 4 0 7 q -6 2 -12 0 z`} fill={color} stroke={INK} strokeWidth={0.6} />
    </g>
  )
}

function Ship({ x, y, s = 1, flag = TERRA }: { x: number; y: number; s?: number; flag?: string }) {
  return (
    <g className="bob" transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -12 0 Q 0 7 12 0 L 9 -3 L -9 -3 Z" fill={PAPER} stroke={INK} strokeWidth={0.8} />
      <line x1={0} y1={-3} x2={0} y2={-20} stroke={INK} strokeWidth={0.9} />
      <path d="M 1 -19 Q 9 -12 1 -5 Z" fill={PAPER} stroke={INK} strokeWidth={0.7} />
      <path d="M 0 -20 l 5 1.5 l -5 1.5 z" fill={flag} />
    </g>
  )
}

/* ---------- building registry ---------- */

export interface BuildingDef {
  id: string
  x: number
  y: number
  label: string
  node: JSX.Element
  r: number // hit radius
  sig?: string // changes when the institution's form changes
}

export function era(s: GameState): number {
  return s.phase === 'founder' ? s.founder.act : 4
}

export function hasAssemblySquare(s: GameState): boolean {
  const i = s.inst
  return i.rule === 'assembly' || i.rule === 'mixed' || i.sovereign === 'council' || i.sovereign === 'league' || i.remedy === 'recall' || i.remedy === 'election'
}

export function buildings(s: GameState): BuildingDef[] {
  const e = era(s)
  const i = s.inst
  const B: BuildingDef[] = []
  const sigs: Record<string, string> = {
    hall: `${i.rule}-${e >= 2 ? i.sovereign : ''}`,
    academy: `${i.academy}-${i.story}`,
    granary: `${i.granary}-${e}`,
    market: `${Math.min(12, 4 + Math.round(s.actual.prosperity / 10))}`,
    harbour: `${i.charter}-${e >= 1}`,
    archive: `${i.records}`,
    press: `${i.records}`,
    watch: `${e >= 2}-${i.emergency}`,
    tribunal: `${i.court}`,
    assembly: `${e >= 4 && i.emergency === 'standing'}`,
    riverward: '',
  }

  // Hall of government
  {
    const x = 560
    const y = 380
    let node: JSX.Element
    if (i.sovereign && e >= 2) {
      node =
        i.sovereign === 'protector' ? (
          <g>
            <Shadow x={x} y={y} w={70} />
            <Box x={x - 18} y={y} w={52} h={34} windows={4} door="closed" columns={0} />
            <Box x={x + 22} y={y - 4} w={20} h={78} roof="pyramid" windows={1} rh={20} />
            <Flag x={x + 28} y={y - 100} color={FOREST} />
          </g>
        ) : i.sovereign === 'council' ? (
          <g>
            <Shadow x={x} y={y} w={84} />
            <Box x={x} y={y} w={92} h={30} windows={9} door="open" roof="gable" rh={14} />
            <Flag x={x} y={y - 46} color={GOLD} />
          </g>
        ) : (
          <g>
            <Shadow x={x} y={y} w={80} />
            <Box x={x - 30} y={y} w={30} h={24} windows={2} door="open" />
            <Box x={x + 28} y={y + 2} w={30} h={24} windows={2} door="open" />
            <Box x={x} y={y - 22} w={30} h={24} windows={2} door="open" />
            <Flag x={x - 30} y={y - 40} color={FOREST} />
            <Flag x={x + 28} y={y - 38} color={TERRA} />
            <Flag x={x} y={y - 62} color={GOLD} />
          </g>
        )
    } else if (i.rule === 'guardians') {
      node = (
        <g>
          <Shadow x={x} y={y} w={60} />
          <Box x={x - 10} y={y} w={54} h={36} windows={4} door="closed" />
          <Box x={x + 26} y={y - 2} w={16} h={58} roof="pyramid" windows={1} rh={16} />
        </g>
      )
    } else if (i.rule === 'elders') {
      node = (
        <g>
          <Shadow x={x} y={y} w={70} />
          <Box x={x} y={y} w={78} h={20} columns={8} roof="flat" />
        </g>
      )
    } else if (i.rule === 'assembly') {
      node = (
        <g>
          <ellipse cx={x} cy={y - 6} rx={44} ry={18} fill={PAPER_D} stroke={INK} strokeWidth={0.9} />
          <ellipse cx={x} cy={y - 6} rx={32} ry={12} fill="none" stroke={INK} strokeWidth={0.7} />
          <ellipse cx={x} cy={y - 6} rx={20} ry={7} fill={PAPER} stroke={INK} strokeWidth={0.7} />
          <Flag x={x} y={y - 8} />
        </g>
      )
    } else if (i.rule === 'mixed') {
      node = (
        <g>
          <Shadow x={x} y={y} w={66} />
          <Box x={x} y={y} w={66} h={30} columns={6} roof="gable" rh={16} />
        </g>
      )
    } else {
      node = (
        <g>
          <circle cx={x} cy={y - 4} r={10} fill={PAPER_D} stroke={INK} strokeWidth={0.9} />
          <Flag x={x} y={y - 8} />
        </g>
      )
    }
    B.push({ id: 'hall', x, y, label: i.sovereign && e >= 2 ? (i.sovereign === 'protector' ? 'The Citadel' : i.sovereign === 'council' ? 'The Council House' : 'The League Halls') : 'The Hall', node, r: 52 })
  }

  // Academy
  if (i.academy || e === 0) {
    const x = 425
    const y = 330
    const node = !i.academy ? (
      <g opacity={0.7}>
        <rect x={x - 22} y={y - 14} width={44} height={14} fill="none" stroke={INK} strokeDasharray="3 3" />
        <line x1={x - 22} y1={y - 14} x2={x - 16} y2={y - 40} stroke={INK} />
        <line x1={x + 22} y1={y - 14} x2={x + 16} y2={y - 40} stroke={INK} />
        <line x1={x - 16} y1={y - 40} x2={x + 16} y2={y - 40} stroke={INK} />
      </g>
    ) : i.academy === 'civic' ? (
      <g>
        <Shadow x={x} y={y} w={56} />
        <Box x={x} y={y} w={54} h={30} roof="dome" windows={3} door="open" />
        {i.story === 'sacred' && (
          <g>
            <circle cx={x - 40} cy={y - 3} r={3.5} fill={INK} />
            <circle cx={x - 33} cy={y - 2} r={3.5} fill="#8b8b83" stroke={INK} strokeWidth={0.6} />
            <circle cx={x - 26} cy={y - 3} r={3.5} fill={TERRA} stroke={INK} strokeWidth={0.6} />
          </g>
        )}
      </g>
    ) : i.academy === 'open' ? (
      <g>
        <Shadow x={x} y={y} w={66} />
        <Box x={x - 26} y={y - 10} w={24} h={18} windows={2} door="open" />
        <Box x={x + 14} y={y - 16} w={22} h={16} windows={1} door="open" />
        <Box x={x - 4} y={y + 4} w={26} h={18} windows={2} door="open" />
      </g>
    ) : (
      <g>
        <Shadow x={x} y={y} w={70} />
        <Box x={x - 28} y={y + 2} w={22} h={18} windows={1} />
        <Box x={x + 28} y={y + 2} w={22} h={18} windows={1} />
        <Box x={x} y={y} w={34} h={30} windows={2} door="open" roof="gable" />
      </g>
    )
    B.push({ id: 'academy', x, y, label: 'The Academy', node, r: 40 })
  }

  // Granary
  {
    const x = 470
    const y = 455
    B.push({
      id: 'granary',
      x,
      y,
      label: 'The Granary',
      r: 30,
      node: (
        <g>
          <Shadow x={x} y={y} w={40} />
          <Box x={x - 12} y={y} w={18} h={26} roof="pyramid" rh={10} />
          <Box x={x + 10} y={y + 2} w={18} h={22} roof="pyramid" rh={10} door={i.granary === 'quiet' && e === 1 ? 'sealed' : 'closed'} />
        </g>
      ),
    })
  }

  // Market
  if (e >= 1) {
    const x = 705
    const y = 300
    const n = Math.min(12, 4 + Math.round(s.actual.prosperity / 10))
    const stalls: JSX.Element[] = []
    for (let k = 0; k < n; k++) {
      const sx = x - 36 + (k % 4) * 22 + (Math.floor(k / 4) % 2) * 8
      const sy = y - 14 + Math.floor(k / 4) * 15
      stalls.push(
        <g key={k}>
          <rect x={sx - 7} y={sy - 6} width={14} height={6} fill={PAPER} stroke={INK} strokeWidth={0.7} />
          <path d={`M ${sx - 9} ${sy - 6} L ${sx} ${sy - 12} L ${sx + 9} ${sy - 6} Z`} fill={k % 3 === 0 ? TERRA : k % 3 === 1 ? ROOF : PAPER_D} stroke={INK} strokeWidth={0.7} />
        </g>,
      )
    }
    B.push({ id: 'market', x, y, label: 'The Market', node: <g>{stalls}</g>, r: 46 })
  }

  // Harbour
  {
    const x = 865
    const y = 425
    const ships = Math.max(1, Math.min(9, Math.round(s.actual.prosperity / 11)))
    const parts: JSX.Element[] = []
    parts.push(<line key="p1" x1={x + 20} y1={y - 22} x2={x + 74} y2={y - 30} stroke={INK} strokeWidth={4} strokeLinecap="round" />)
    parts.push(<line key="p2" x1={x + 22} y1={y + 6} x2={x + 80} y2={y + 6} stroke={INK} strokeWidth={4} strokeLinecap="round" />)
    if (e >= 1) parts.push(<path key="mole" d={`M ${x + 40} ${y + 50} Q ${x + 120} ${y + 30} ${x + 130} ${y - 40}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.85} />)
    if (e >= 1 && i.charter === 'houses')
      parts.push(
        <g key="keel">
          <Shadow x={x - 8} y={y} w={30} />
          <Box x={x - 8} y={y} w={26} h={52} roof="pyramid" windows={2} rh={14} />
          <Flag x={x - 2} y={y - 70} color={GOLD} />
        </g>,
      )
    else if (e >= 1 && i.charter === 'people')
      parts.push(
        <g key="guild">
          <Shadow x={x - 8} y={y} w={34} />
          <Box x={x - 8} y={y} w={34} h={20} windows={3} door="open" />
          {[0, 1, 2].map((k) => (
            <line key={k} x1={x - 26} y1={y + 3 + k * 3} x2={x + 10} y2={y + 3 + k * 3} stroke={INK} strokeWidth={0.7} />
          ))}
          <Flag x={x + 8} y={y - 32} color={TERRA} />
        </g>,
      )
    else
      parts.push(
        <g key="board">
          <Shadow x={x - 8} y={y} w={28} />
          <Box x={x - 8} y={y} w={28} h={22} windows={2} door="closed" />
        </g>,
      )
    for (let k = 0; k < ships; k++) {
      const sx = x + 50 + (k % 3) * 34 + (k > 2 ? 18 : 0)
      const sy = y - 50 + Math.floor(k / 3) * 34
      parts.push(<Ship key={'s' + k} x={sx} y={sy} s={0.9} flag={i.charter === 'houses' ? GOLD : TERRA} />)
    }
    B.push({ id: 'harbour', x, y, label: 'The Harbour', node: <g>{parts}</g>, r: 46 })
  }

  // House of Records / Press
  if (i.records && i.records !== 'broadsheets') {
    const x = 650
    const y = 470
    const node =
      i.records === 'open' ? (
        <g>
          <Shadow x={x} y={y} w={56} />
          <Box x={x} y={y} w={54} h={28} columns={6} door="open" roof="gable" rh={14} />
        </g>
      ) : i.records === 'state' ? (
        <g>
          <Shadow x={x} y={y} w={50} />
          <Box x={x} y={y} w={48} h={30} windows={3} door="closed" roof="flat" />
        </g>
      ) : (
        <g>
          <Shadow x={x} y={y} w={50} />
          <Box x={x} y={y} w={48} h={32} windows={0} door="sealed" roof="flat" />
        </g>
      )
    B.push({ id: 'archive', x, y, label: 'House of Records', node, r: 36 })
  }
  if (e >= 1 && i.records) {
    const x = 740
    const y = 545
    const node =
      i.records === 'broadsheets' ? (
        <g>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <Box x={x - 26 + k * 24} y={y + (k % 2) * 8} w={18} h={13} windows={1} />
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={'sh' + k} x={x - 34 + k * 14} y={y + 16} width={8} height={10} fill={PAPER} stroke={INK} strokeWidth={0.5} />
          ))}
          <line x1={x - 36} y1={y + 16} x2={x + 34} y2={y + 16} stroke={INK} strokeWidth={0.6} />
        </g>
      ) : (
        <g>
          <Box x={x} y={y} w={22} h={14} windows={1} />
        </g>
      )
    B.push({ id: 'press', x, y, label: i.records === 'broadsheets' ? 'The Presses' : 'The Gazette', node, r: 32 })
  }

  // Watch
  {
    const x = 360
    const y = 465
    const big = e >= 2
    const node = big ? (
      <g>
        <Shadow x={x} y={y} w={56} />
        <Box x={x} y={y} w={50} h={30} roof="flat" door="closed" windows={2} />
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} x={x - 25 + k * 11} y={y - 36} width={6} height={6} fill={PAPER} stroke={INK} strokeWidth={0.7} />
        ))}
        {s.inst.emergency === 'standing' && <Flag x={x - 20} y={y - 36} color={INK} />}
      </g>
    ) : (
      <g>
        <Shadow x={x} y={y} w={24} />
        <Box x={x} y={y} w={22} h={18} roof="pyramid" rh={10} door="closed" />
      </g>
    )
    B.push({ id: 'watch', x, y, label: 'The Watch', node, r: 34 })
  }

  // Tribunal
  if (i.court && i.court !== 'none') {
    const independent = i.court === 'independent'
    const x = independent ? 730 : 612
    const y = independent ? 395 : 392
    const node = independent ? (
      <g>
        <Shadow x={x} y={y} w={46} />
        <Box x={x} y={y} w={44} h={26} columns={4} roof="gable" rh={14} door="open" />
      </g>
    ) : (
      <g>
        <Box x={x} y={y} w={22} h={18} windows={1} door="closed" roof="flat" />
      </g>
    )
    B.push({ id: 'tribunal', x, y, label: independent ? 'The Tribunal' : 'Court of the Sovereign', node, r: 30 })
  }

  // Assembly square
  if (hasAssemblySquare(s) && (e >= 3 || i.rule === 'assembly' || i.rule === 'mixed')) {
    const x = 600
    const y = 570
    const closed = e >= 4 && i.emergency === 'standing'
    const node = (
      <g>
        <ellipse cx={x} cy={y - 4} rx={40} ry={15} fill={PAPER_D} stroke={INK} strokeWidth={0.9} />
        <ellipse cx={x} cy={y - 4} rx={26} ry={9} fill="none" stroke={INK} strokeWidth={0.6} strokeDasharray="2 2" />
        {closed && (
          <g>
            <line x1={x - 40} y1={y - 4} x2={x + 40} y2={y - 4} stroke={TERRA} strokeWidth={2} />
            <circle cx={x} cy={y - 4} r={4} fill={TERRA} />
          </g>
        )}
      </g>
    )
    B.push({ id: 'assembly', x, y, label: 'The Assembly Square', node, r: 40 })
  }

  // River Ward household (citizen only)
  if (e >= 4) {
    const x = 470
    const y = 585
    B.push({
      id: 'riverward',
      x,
      y,
      label: 'Hal Pell’s house',
      r: 22,
      node: (
        <g>
          <House x={x} y={y} s={1.4} tone={1} />
        </g>
      ),
    })
  }
  return B.map((b) => ({ ...b, sig: sigs[b.id] ?? '' }))
}

/* ---------- residential fabric ---------- */

interface Spot {
  x: number
  y: number
  tone: number
  s: number
}

function residences(s: GameState, avoid: BuildingDef[]): Spot[] {
  const e = era(s)
  const r = mulberry32(subSeed(s.seed, 'houses'))
  const zones = [
    { cx: 555, cy: 420, rx: 200, ry: 120, w: 1 },
    { cx: 500, cy: 560, rx: 150, ry: 55, w: 0.8 },
    { cx: 800, cy: 480, rx: 60, ry: 80, w: 0.5 },
    { cx: 260, cy: 245, rx: 110, ry: 45, w: 0.35 },
    { cx: 690, cy: 230, rx: 90, ry: 50, w: 0.4 },
  ]
  const target = Math.round(18 + e * 20 + s.actual.prosperity * 0.5)
  const out: Spot[] = []
  let tries = 0
  while (out.length < target && tries < target * 30) {
    tries++
    const z = zones[Math.floor(r() * zones.length)]
    if (r() > z.w) continue
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r())
    const x = z.cx + Math.cos(a) * z.rx * d
    const y = z.cy + Math.sin(a) * z.ry * d
    if (avoid.some((b) => Math.hypot(b.x - x, (b.y - y) * 1.4) < b.r + 10)) continue
    if (out.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.6) < 17)) continue
    if (riverDist(x, y) < 22) continue
    if (x > 905) continue
    out.push({ x, y, tone: r() < 0.25 ? 1 : 0, s: 0.85 + r() * 0.35 })
  }
  return out
}

const RIVER_PTS: [number, number][] = (() => {
  const pts: [number, number][] = []
  const seg = (p0: number[], p1: number[], p2: number[], p3: number[]) => {
    for (let t = 0; t <= 1; t += 0.05) {
      const u = 1 - t
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ])
    }
  }
  seg([30, 150], [150, 180], [220, 260], [330, 300])
  seg([330, 300], [440, 340], [450, 505], [560, 505])
  seg([560, 505], [680, 505], [760, 440], [905, 440])
  return pts
})()
const RIVER_D = 'M 30 150 C 150 180, 220 260, 330 300 C 440 340, 450 505, 560 505 C 680 505, 760 440, 905 440'

function riverDist(x: number, y: number) {
  let m = Infinity
  for (const [px, py] of RIVER_PTS) m = Math.min(m, Math.hypot(px - x, py - y))
  return m
}

/* ---------- static terrain ---------- */

function Terrain({ seed }: { seed: number }) {
  const hills = useMemo(() => {
    const r = mulberry32(subSeed(seed, 'hills'))
    const out: { x: number; y: number; w: number }[] = []
    for (let k = 0; k < 34; k++) out.push({ x: 40 + r() * 340, y: 40 + r() * 170, w: 26 + r() * 30 })
    return out.sort((a, b) => a.y - b.y)
  }, [seed])
  const fields = useMemo(() => {
    const r = mulberry32(subSeed(seed, 'fields'))
    const out: { x: number; y: number; w: number; h: number; a: number }[] = []
    for (let k = 0; k < 16; k++) out.push({ x: 60 + r() * 260, y: 520 + r() * 190, w: 40 + r() * 50, h: 22 + r() * 26, a: r() < 0.5 ? 0 : 1 })
    return out
  }, [seed])
  return (
    <g>
      {/* sea */}
      <path d="M 930 0 C 895 120, 965 200, 925 300 C 895 380, 915 420, 905 470 C 890 560, 965 640, 945 760 L 1200 760 L 1200 0 Z" fill="#dcd3be" />
      <path d="M 930 0 C 895 120, 965 200, 925 300 C 895 380, 915 420, 905 470 C 890 560, 965 640, 945 760 L 1200 760 L 1200 0 Z" fill="url(#waves)" />
      <path d="M 930 0 C 895 120, 965 200, 925 300 C 895 380, 915 420, 905 470 C 890 560, 965 640, 945 760" fill="none" stroke={INK} strokeWidth={1.2} />
      <path d="M 942 0 C 907 120, 977 200, 937 300 C 907 380, 927 420, 917 470 C 902 560, 977 640, 957 760" fill="none" stroke={INK} strokeWidth={0.5} opacity={0.5} />
      <path d="M 956 0 C 921 120, 991 200, 951 300 C 921 380, 941 420, 931 470 C 916 560, 991 640, 971 760" fill="none" stroke={INK} strokeWidth={0.4} opacity={0.3} />
      {/* fields */}
      {fields.map((f, k) => (
        <g key={k} transform={`translate(${f.x},${f.y})`} opacity={0.55}>
          <rect width={f.w} height={f.h} fill="none" stroke={INK} strokeWidth={0.5} />
          {Array.from({ length: Math.floor((f.a ? f.w : f.h) / 4) }, (_, j) =>
            f.a ? <line key={j} x1={j * 4} y1={0} x2={j * 4} y2={f.h} stroke={INK} strokeWidth={0.3} /> : <line key={j} x1={0} y1={j * 4} x2={f.w} y2={j * 4} stroke={INK} strokeWidth={0.3} />,
          )}
        </g>
      ))}
      {/* hills */}
      {hills.map((h, k) => (
        <g key={k}>
          <path d={`M ${h.x - h.w / 2} ${h.y} Q ${h.x} ${h.y - h.w * 0.55} ${h.x + h.w / 2} ${h.y}`} fill={PAPER} stroke={INK} strokeWidth={0.8} />
          {Array.from({ length: 5 }, (_, j) => (
            <line key={j} x1={h.x + j * (h.w / 12)} y1={h.y - h.w * 0.25 + j * 1.6} x2={h.x + j * (h.w / 12) + 3} y2={h.y - 1} stroke={INK} strokeWidth={0.4} />
          ))}
        </g>
      ))}
      {/* roads */}
      <path d="M 560 380 C 480 300, 380 250, 250 230" fill="none" stroke={INK} strokeWidth={0.8} strokeDasharray="5 4" opacity={0.5} />
      <path d="M 560 380 C 650 390, 760 410, 860 425" fill="none" stroke={INK} strokeWidth={0.8} strokeDasharray="5 4" opacity={0.5} />
      <path d="M 560 380 C 560 450, 520 560, 480 740" fill="none" stroke={INK} strokeWidth={0.8} strokeDasharray="5 4" opacity={0.5} />
      {/* river */}
      <path d={RIVER_D} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" opacity={0.9} />
      <path d={RIVER_D} fill="none" stroke="#e7dec9" strokeWidth={21.5} strokeLinecap="round" />
      <path d={RIVER_D} fill="none" stroke={INK} strokeWidth={0.6} opacity={0.35} strokeDasharray="10 6" transform="translate(0,-5)" />
      <path className="river-flow" d={RIVER_D} fill="none" stroke={INK} strokeWidth={1} opacity={0.45} transform="translate(0,4)" />
      {/* ford & bridge */}
      <g transform="translate(498,490) rotate(-80)">
        <rect x={-15} y={-4} width={30} height={8} fill={PAPER} stroke={INK} strokeWidth={0.8} />
        {[-10, -5, 0, 5, 10].map((v) => (
          <line key={v} x1={v} y1={-4} x2={v} y2={4} stroke={INK} strokeWidth={0.5} />
        ))}
      </g>
    </g>
  )
}

function Ornaments({ name }: { name: string }) {
  return (
    <g>
      {/* compass rose */}
      <g transform="translate(1025,620) scale(0.8)">
        <circle r={38} fill="none" stroke={INK} strokeWidth={0.6} />
        <circle r={30} fill="none" stroke={INK} strokeWidth={0.4} />
        <path d="M 0 -46 L 6 0 L 0 46 L -6 0 Z" fill={PAPER} stroke={INK} strokeWidth={0.8} />
        <path d="M 0 -46 L 6 0 L 0 0 Z" fill={INK} />
        <path d="M -46 0 L 0 -6 L 46 0 L 0 6 Z" fill={PAPER} stroke={INK} strokeWidth={0.8} />
        <path d="M 46 0 L 0 -6 L 0 0 Z" fill={INK} />
        <text y={-52} textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize={14} fill={INK}>
          N
        </text>
      </g>
      {/* cartouche */}
      <g transform="translate(166,646)">
        <rect x={0} y={0} width={260} height={48} fill={PAPER} stroke={INK} strokeWidth={0.8} />
        <rect x={4} y={4} width={252} height={40} fill="none" stroke={INK} strokeWidth={0.4} />
        <text x={130} y={26} textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize={22} fontStyle="italic" fill={INK}>
          {name}
        </text>
        <text x={130} y={39} textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize={7} letterSpacing={2.5} fill={INK} opacity={0.7}>
          A PLAN OF THE CITY AND ITS HARBOUR
        </text>
      </g>
      {/* scale */}
      <g transform="translate(440,684)">
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={k * 20} y={0} width={20} height={4} fill={k % 2 ? PAPER : INK} stroke={INK} strokeWidth={0.5} />
        ))}
      </g>
    </g>
  )
}

function Walls({ s }: { s: GameState }) {
  const e = era(s)
  if (e < 2) return null
  const strong = s.inst.sovereign === 'protector' || s.actual.security > 58
  const towers: [number, number][] = [
    [330, 330],
    [400, 250],
    [520, 230],
    [650, 240],
    [770, 300],
    [330, 520],
  ]
  return (
    <g opacity={strong ? 0.9 : 0.55}>
      <path d="M 330 520 C 300 440, 300 380, 330 330 C 360 280, 380 260, 400 250 C 450 228, 480 226, 520 230 C 570 232, 610 236, 650 240 C 700 250, 740 270, 770 300 C 800 330, 830 360, 850 380" fill="none" stroke={INK} strokeWidth={strong ? 3.4 : 1.8} strokeDasharray={strong ? undefined : '6 5'} />
      {strong &&
        towers.map(([x, y], k) => (
          <g key={k}>
            <Box x={x} y={y + 6} w={10} h={14} roof="flat" />
          </g>
        ))}
      {s.inst.sovereign === 'league' &&
        [
          [160, 200],
          [290, 140],
        ].map(([x, y], k) => <Box key={'lt' + k} x={x} y={y} w={10} h={22} roof="pyramid" rh={8} />)}
    </g>
  )
}

/* ---------- the map ---------- */

export interface MapMarker {
  state: 'open' | 'closed' | 'taken'
}

export function CityMap({
  state,
  focus,
  selected,
  onSelect,
  markers,
  ambient = false,
}: {
  state: GameState
  focus?: string | null
  selected?: string | null
  onSelect?: (id: string) => void
  markers?: Record<string, MapMarker>
  ambient?: boolean
}) {
  const bs = useMemo(() => buildings(state), [state])
  const homes = useMemo(() => residences(state, bs), [state, bs])
  const citizen = state.phase !== 'founder'
  type Item = { y: number; el: JSX.Element }
  const items: Item[] = []
  homes.forEach((h, k) =>
    items.push({
      y: h.y,
      el: (
        <g key={'h' + k}>
          <House x={h.x} y={h.y} s={h.s} tone={h.tone} />
          {k % 9 === 0 && !ambient && <circle className="smoke" style={{ animationDelay: `${(k % 7) * 0.9}s` }} cx={h.x + 2} cy={h.y - 14} r={2.4} fill={INK} opacity={0.25} />}
        </g>
      ),
    }),
  )
  bs.forEach((b) => {
    const isFocus = focus === b.id
    const isSel = selected === b.id
    const mk = markers?.[b.id]
    const key = (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault()
        onSelect?.(b.id)
      }
    }
    items.push({
      y: b.y,
      el: (
        <g
          key={b.id}
          className={`bld ${isFocus || isSel ? 'focus' : ''}`}
          role={ambient ? undefined : 'button'}
          tabIndex={ambient ? -1 : 0}
          aria-label={b.label}
          onClick={() => onSelect?.(b.id)}
          onKeyDown={key}
        >
          <ellipse className="hl" cx={b.x + 4} cy={b.y - 2} rx={b.r + 6} ry={(b.r + 6) * 0.42} fill="rgba(167,139,85,0.12)" stroke={GOLD} strokeWidth={1.4} strokeDasharray="4 3" />
          {isFocus && !ambient && <ellipse className="pulse" cx={b.x + 4} cy={b.y - 2} rx={b.r + 10} ry={(b.r + 10) * 0.42} fill="none" stroke={citizen ? TERRA : GOLD} strokeWidth={2} />}
          <g className={state.phase === 'founder' ? 'newbuild' : undefined} key={b.id + ':' + b.sig}>
            {b.node}
          </g>
          <circle className="hit" cx={b.x} cy={b.y - 16} r={b.r} />
          {mk && (
            <g transform={`translate(${b.x + b.r * 0.55},${b.y - b.r - 6})`}>
              {mk.state === 'closed' ? (
                <g>
                  <circle r={9} fill={TERRA} stroke={INK} strokeWidth={0.8} />
                  <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke={PAPER} strokeWidth={1.8} />
                </g>
              ) : mk.state === 'taken' ? (
                <g>
                  <circle r={9} fill={FOREST} stroke={INK} strokeWidth={0.8} />
                  <path d="M -4 0 L -1 3 L 4 -3" stroke={PAPER} strokeWidth={1.8} fill="none" />
                </g>
              ) : (
                <g>
                  <circle r={9} fill={PAPER} stroke={TERRA} strokeWidth={1.4} />
                  <circle r={3} fill={TERRA} />
                </g>
              )}
            </g>
          )}
        </g>
      ),
    })
  })
  items.sort((a, b) => a.y - b.y)

  return (
    <svg className="city" viewBox="140 100 940 610" preserveAspectRatio="xMidYMid slice" role={ambient ? 'presentation' : 'group'} aria-label={ambient ? undefined : `Map of ${state.name}`}>
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke={INK} strokeWidth="0.7" opacity="0.55" />
        </pattern>
        <pattern id="waves" width="40" height="10" patternUnits="userSpaceOnUse">
          <path d="M 0 6 Q 10 2 20 6 T 40 6" fill="none" stroke={INK} strokeWidth="0.45" opacity="0.4" />
        </pattern>
        <radialGradient id="paperlight" cx="45%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#f6efe0" />
          <stop offset="100%" stopColor="#e3d7bd" />
        </radialGradient>
      </defs>
      <rect width="1200" height="760" fill="url(#paperlight)" />
      <Terrain seed={state.seed} />
      <Walls s={state} />
      {!ambient && (
        <g>
          <text className="maplabel district" x={250} y={150}>
            The Highlands
          </text>
          <text className="maplabel district" x={380} y={640}>
            River Ward
          </text>
          <text className="maplabel district" x={520} y={300}>
            Old Quarter
          </text>
          <text className="maplabel district" x={990} y={220}>
            The Sea
          </text>
          <text className="maplabel district" x={200} y={600}>
            The Fields
          </text>
        </g>
      )}
      {items.map((it) => it.el)}
      {!ambient && (
        <g aria-hidden>
          {bs.map((b) => (
            <text key={'lbl' + b.id} className="maplabel" x={b.x} y={b.y + 22} textAnchor="middle">
              {b.id === 'riverward' ? 'Hal Pell’s house · your street' : b.label}
            </text>
          ))}
        </g>
      )}
      <Ornaments name={state.name} />
      <rect x="146" y="106" width="928" height="598" fill="none" stroke={INK} strokeWidth="1" opacity="0.6" />
      <rect x="152" y="112" width="916" height="586" fill="none" stroke={INK} strokeWidth="0.4" opacity="0.5" />
    </svg>
  )
}
