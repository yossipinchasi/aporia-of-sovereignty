/**
 * Checks every quotation in the Commonplace Book against the public-domain
 * Project Gutenberg text it claims to come from (files in sources/).
 *
 * Matching is deliberately tolerant of typography only: case, curly vs
 * straight quotes, punctuation, dashes and line-wrapping are ignored. Words
 * must match exactly and in order. An ellipsis ("…" or "...") marks an
 * omission: each fragment between ellipses must occur, in order, in the source.
 *
 * This verifies the wording against the Gutenberg editions only. It says
 * nothing about the course's assigned editions, which were not supplied.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COMPANION, editionOf } from '../src/content/companion'

export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Split a quotation at ellipses into normalised fragments. Leading/trailing ellipses just drop out. */
export function fragments(text: string): string[] {
  return text
    .split(/…|\.\s*\.\s*\./)
    .map(normalise)
    .filter((f) => f.length > 0)
}

/** True if every fragment occurs in `haystack` (already normalised), in order. */
export function occursInOrder(frags: string[], haystack: string): boolean {
  let from = 0
  for (const f of frags) {
    const i = haystack.indexOf(f, from)
    if (i < 0) return false
    from = i + f.length
  }
  return true
}

const cache = new Map<string, string>()
/** The source file is chosen from the quotation's `source` string, via EDITIONS in companion.ts. */
function sourceText(source: string): string {
  const ed = editionOf({ text: '', source, verify: true })
  if (!ed) throw new Error(`No Project Gutenberg edition mapped for "${source}"`)
  if (!cache.has(ed.file)) cache.set(ed.file, normalise(readFileSync(ed.file, 'utf8')))
  return cache.get(ed.file)!
}

describe('helpers', () => {
  it('normalises typography and handles ellipses', () => {
    expect(normalise('Sons’ sons—and “posterity”,  after')).toBe('sons sons and posterity after')
    expect(fragments('…a b... c d…')).toEqual(['a b', 'c d'])
    expect(occursInOrder(['a b', 'c d'], 'x a b y c d z')).toBe(true)
    expect(occursInOrder(['c d', 'a b'], 'x a b y c d z')).toBe(false)
  })
  it('rejects a misquotation (the wording this file used before it was checked)', () => {
    const jowett = sourceText('Plato, Republic, tr. B. Jowett')
    const old = 'And if there be any one city in which the rulers and subjects will be agreed as to the question who are to rule, that again will be our State?'
    expect(occursInOrder(fragments(old), jowett)).toBe(false)
  })
})

describe('every quotation occurs verbatim in its Project Gutenberg source', () => {
  const quotes = COMPANION.flatMap((e) => e.quotes.map((q, k) => ({ id: `${e.id}#${k}`, q })))
  it('there are quotations to check', () => expect(quotes.length).toBeGreaterThan(0))
  for (const { id, q } of quotes) {
    it(`${id}: ${q.text.slice(0, 60)}`, () => {
      const frags = fragments(q.text)
      expect(frags.length, 'empty quotation').toBeGreaterThan(0)
      expect(occursInOrder(frags, sourceText(q.source)), `not found in source: ${q.text}`).toBe(true)
      expect(q.checked, 'quote must be marked as checked against Gutenberg').toBe('gutenberg')
    })
  }
})
