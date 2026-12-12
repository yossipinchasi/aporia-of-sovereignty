import type { GameState } from './types'
import type { HistorySummary } from './analysis'

const KEY = 'aporia:save:v3'
const HIST = 'aporia:history:v3'

const store = (): Storage | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export function save(s: GameState) {
  try {
    store()?.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage full or unavailable: play continues unsaved */
  }
}

export function load(): GameState | null {
  try {
    const raw = store()?.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as GameState
    return s && s.version === 3 ? s : null
  } catch {
    return null
  }
}

export function clearSave() {
  store()?.removeItem(KEY)
}

export function history(): HistorySummary[] {
  try {
    return JSON.parse(store()?.getItem(HIST) ?? '[]') as HistorySummary[]
  } catch {
    return []
  }
}

export function recordHistory(h: HistorySummary) {
  const all = history().filter((x) => x.id !== h.id)
  all.unshift(h)
  try {
    store()?.setItem(HIST, JSON.stringify(all.slice(0, 12)))
  } catch {
    /* ignore */
  }
}

export function clearHistory() {
  store()?.removeItem(HIST)
}
