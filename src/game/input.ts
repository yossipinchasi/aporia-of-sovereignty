/** Shared input state: keyboard, on-screen joystick and camera nudges. */

export const input = {
  keys: new Set<string>(),
  /** on-screen joystick, x right, y forward, each -1..1 */
  stick: { x: 0, y: 0 },
  /** accumulated camera rotation from mouse drag or keys, consumed per frame */
  yawDelta: 0,
  zoomDelta: 0,
  enabled: true,
}

const MOVE_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'q', 'r'])

export function attachKeyboard() {
  const down = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (MOVE_KEYS.has(k)) {
      input.keys.add(k)
      if (k.startsWith('arrow') && input.enabled) e.preventDefault()
    }
  }
  const up = (e: KeyboardEvent) => input.keys.delete(e.key.toLowerCase())
  const blur = () => input.keys.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
  }
}

export function moveAxes(): { x: number; y: number; run: boolean } {
  const k = input.keys
  let x = 0
  let y = 0
  if (k.has('w') || k.has('arrowup')) y += 1
  if (k.has('s') || k.has('arrowdown')) y -= 1
  if (k.has('d') || k.has('arrowright')) x += 1
  if (k.has('a') || k.has('arrowleft')) x -= 1
  x += input.stick.x
  y += input.stick.y
  const m = Math.hypot(x, y)
  if (m > 1) {
    x /= m
    y /= m
  }
  const stickRun = Math.hypot(input.stick.x, input.stick.y) > 0.85
  return { x, y, run: k.has('shift') || stickRun }
}
