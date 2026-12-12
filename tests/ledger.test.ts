/** Writes docs/SOURCE_LEDGER.md from content/companion.ts (run with REPORT=1). */
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { COMPANION, COMPANION_INDEX, LEDGER } from '../src/content/companion'

it.runIf(process.env.REPORT)('writes the source ledger', () => {
  const o: string[] = ['# Philosophical source ledger\n', 'Generated from `src/content/companion.ts`, which is the same data the in-game Commonplace Book shows.\n', '> **Verification status.** Every quotation below comes from a named public-domain translation, and every one is marked *verify*. The essay and the course editions were not supplied with the project, so no quotation has been checked against the assigned texts. Please confirm wording and line references against your edition before citing. Paraphrases are labelled as paraphrases.\n', '\n## Mechanic → text → code\n', '| Mechanic | Textual basis | Implementation |', '|---|---|---|']
  for (const l of LEDGER) o.push(`| ${l.mechanic} | ${l.entries.map((e) => `${COMPANION_INDEX[e].thinker}, ${COMPANION_INDEX[e].ref}`).join('; ')} | \`${l.where}\` |`)
  o.push('\n## Entries\n')
  for (const e of COMPANION) {
    o.push(`### ${e.thinker}: *${e.work}*, ${e.ref}\n`)
    for (const q of e.quotes) o.push(`> “${q.text}”  \n> (${q.source})${q.verify ? ' **[verify]**' : ''}\n`)
    if (e.paraphrase) o.push(`*${e.paraphrase}*\n`)
    o.push(`**Argument.** ${e.argument}\n\n**How the game translates it.** ${e.mechanic}\n\n**Original position vs. our interpretation.** ${e.distinction}\n`)
  }
  writeFileSync('docs/SOURCE_LEDGER.md', o.join('\n') + '\n')
})
