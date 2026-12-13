/** Heads-up display: objective, minimap, interaction prompt, status, touch controls. */
import { useEffect, useRef } from 'react'
import { input } from './input'
import { PLACES, RIVER_HALF, RIVER_POINTS, ROADS, SEA_X, BRIDGES, riverZ, type V2 } from './layout'
import type { Live } from './Scene'
import type { Objective } from './quests'
import { Key } from './ui'

const MAP = { x0: -92, x1: 80, z0: -60, z1: 64 }

export function Minimap({ live, objective, markers, labels }: { live: React.RefObject<Live>; objective: Objective; markers: { pos: V2; kind: string }[]; labels: { id: string; name: string }[] }) {
  const base = useRef<HTMLCanvasElement>(null)
  const dyn = useRef<HTMLCanvasElement>(null)
  const W = 190
  const H = Math.round((W * (MAP.z1 - MAP.z0)) / (MAP.x1 - MAP.x0))
  const sx = (x: number) => ((x - MAP.x0) / (MAP.x1 - MAP.x0)) * W
  const sz = (z: number) => ((z - MAP.z0) / (MAP.z1 - MAP.z0)) * H
  useEffect(() => {
    const c = base.current?.getContext('2d')
    if (!c) return
    c.clearRect(0, 0, W, H)
    c.fillStyle = '#E8DFCC'
    c.fillRect(0, 0, W, H)
    c.fillStyle = '#7E9C9A'
    c.fillRect(sx(SEA_X), 0, W - sx(SEA_X), H)
    c.strokeStyle = '#7E9C9A'
    c.lineWidth = ((RIVER_HALF * 2) / (MAP.x1 - MAP.x0)) * W
    c.beginPath()
    for (let x = RIVER_POINTS[0][0]; x <= SEA_X; x += 2) {
      const z = riverZ(x)
      if (x === RIVER_POINTS[0][0]) c.moveTo(sx(x), sz(z))
      else c.lineTo(sx(x), sz(z))
    }
    c.stroke()
    c.strokeStyle = '#CDBF9F'
    c.lineWidth = 2.2
    for (const r of ROADS) {
      c.beginPath()
      r.forEach(([x, z], k) => (k ? c.lineTo(sx(x), sz(z)) : c.moveTo(sx(x), sz(z))))
      c.stroke()
    }
    c.fillStyle = '#CDBF9F'
    for (const b of BRIDGES) c.fillRect(sx(b.x) - 2, sz(riverZ(b.x)) - 4, 4, 8)
    c.fillStyle = '#5B5A4E'
    for (const p of Object.values(PLACES)) if (p.rect) c.fillRect(sx(p.rect.x - p.rect.w / 2), sz(p.rect.z - p.rect.d / 2), (p.rect.w / (MAP.x1 - MAP.x0)) * W, (p.rect.d / (MAP.z1 - MAP.z0)) * H)
  }, [H])
  const objRef = useRef(objective)
  objRef.current = objective
  const mRef = useRef(markers)
  mRef.current = markers
  useEffect(() => {
    let raf = 0
    const draw = () => {
      const c = dyn.current?.getContext('2d')
      const L = live.current
      if (c && L) {
        c.clearRect(0, 0, W, H)
        for (const m of mRef.current) {
          c.fillStyle = m.kind === 'closed' ? '#A35F4B' : m.kind === 'done' ? '#8E9A88' : m.kind === 'inspect' ? '#F5F0E6' : '#C9A764'
          c.strokeStyle = '#242824'
          c.lineWidth = 1
          c.beginPath()
          c.arc(sx(m.pos[0]), sz(m.pos[1]), 3, 0, Math.PI * 2)
          c.fill()
          c.stroke()
        }
        const t = objRef.current.target
        if (t) {
          const pulse = 4 + Math.sin(performance.now() / 250) * 1.5
          c.strokeStyle = '#C9A764'
          c.lineWidth = 2
          c.beginPath()
          c.arc(sx(t[0]), sz(t[1]), pulse + 3, 0, Math.PI * 2)
          c.stroke()
        }
        // the player as an arrow
        c.save()
        c.translate(sx(L.pos.x), sz(L.pos.z))
        c.rotate(-L.heading + Math.PI)
        c.fillStyle = '#183B32'
        c.strokeStyle = '#F5F0E6'
        c.lineWidth = 1.5
        c.beginPath()
        c.moveTo(0, -6)
        c.lineTo(4.5, 5)
        c.lineTo(0, 2.5)
        c.lineTo(-4.5, 5)
        c.closePath()
        c.fill()
        c.stroke()
        c.restore()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [live, H])
  return (
    <div className="g-minimap" aria-hidden>
      <canvas ref={base} width={W} height={H} />
      <canvas ref={dyn} width={W} height={H} />
      <div className="n">N</div>
      {labels.length > 0 && <div className="lab">{labels[0].name}</div>}
    </div>
  )
}

export function ObjectivePanel({ eyebrow, objective }: { eyebrow: string; objective: Objective }) {
  return (
    <div className="g-objective" role="status" aria-live="polite">
      <div className="g-eyebrow">{eyebrow}</div>
      <div className="t">{objective.title}</div>
      {objective.detail && <div className="d">{objective.detail}</div>}
    </div>
  )
}

export function Prompt({ text, onPress }: { text: string | null; onPress: () => void }) {
  if (!text) return null
  return (
    <button className="g-prompt" onClick={onPress}>
      <Key k="E" /> {text}
    </button>
  )
}

/** On-screen joystick for touch devices. */
export function TouchStick() {
  const ref = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let id: number | null = null
    const set = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      let dx = (e.clientX - cx) / (r.width / 2)
      let dy = (e.clientY - cy) / (r.height / 2)
      const m = Math.hypot(dx, dy)
      if (m > 1) {
        dx /= m
        dy /= m
      }
      input.stick.x = dx
      input.stick.y = -dy
      if (knob.current) knob.current.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`
    }
    const down = (e: PointerEvent) => {
      id = e.pointerId
      el.setPointerCapture(e.pointerId)
      set(e)
    }
    const move = (e: PointerEvent) => e.pointerId === id && set(e)
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = null
      input.stick.x = 0
      input.stick.y = 0
      if (knob.current) knob.current.style.transform = ''
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [])
  return (
    <div className="g-stick" ref={ref} aria-hidden>
      <div className="k" ref={knob} />
    </div>
  )
}
