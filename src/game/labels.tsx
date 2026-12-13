/**
 * Screen labels (nametags, place names) drawn as ordinary DOM in one layer
 * over the canvas, and moved every frame by a projector inside the scene.
 * One React root, no per-label portals.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'

export interface Label {
  id: string
  at: [number, number, number]
  className: string
  content: ReactNode
  /** hide beyond this distance from the player (world units) */
  near?: number
  /** always show */
  pinned?: boolean
}

const els = new Map<string, HTMLDivElement>()

export function LabelLayer({ labels }: { labels: Label[] }) {
  return (
    <div className="g-labels" aria-hidden="true">
      {labels.map((l) => (
        <div
          key={l.id}
          className={l.className}
          style={{ opacity: 0 }}
          ref={(el) => {
            if (el) els.set(l.id, el)
            else els.delete(l.id)
          }}
        >
          {l.content}
        </div>
      ))}
    </div>
  )
}

const v = new THREE.Vector3()

export function LabelProjector({ labels, from }: { labels: Label[]; from: React.RefObject<{ pos: THREE.Vector3 } | null> }) {
  const { camera, size } = useThree()
  const ref = useRef(labels)
  ref.current = labels
  useFrame(() => {
    const p = from.current?.pos
    for (const l of ref.current) {
      const el = els.get(l.id)
      if (!el) continue
      v.set(l.at[0], l.at[1], l.at[2])
      const far = l.near !== undefined && !l.pinned && p ? Math.hypot(p.x - l.at[0], p.z - l.at[2]) > l.near : false
      v.project(camera)
      const off = v.z > 1 || v.x < -1.2 || v.x > 1.2 || v.y < -1.2 || v.y > 1.2
      if (far || off) {
        if (el.style.opacity !== '0') el.style.opacity = '0'
        continue
      }
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
      if (el.style.opacity !== '1') el.style.opacity = '1'
    }
  })
  return null
}
