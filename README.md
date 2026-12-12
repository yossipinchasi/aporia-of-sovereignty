# The Aporia of Sovereignty

**Play online:** https://aporia-of-sovereignty.vercel.app


*Who Judges the Judge?*

A philosophical strategy game by **Yossi Pinchasi**, made for Contemporary Civilization at Columbia University. It accompanies the essay *Who Judges the Judge?* on Plato, Machiavelli, Hobbes and Locke.

You found a city across three generations. You decide who rules, what children learn, what the records keep, who holds the sword, and who may judge those who hold it. Then the founder's era ends, and you are born into that city as an ordinary citizen. You have to judge a contested act of government using only the education, records, courts and remedies you created.

A first playthrough takes about 10 to 15 minutes. It needs no account, no network connection after loading, and no AI service.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build and deploy

```bash
npm run build      # type-checks, then writes a static site to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

`dist/` is a fully static site, so any static host will work:

- **Netlify:** drag `dist/` onto app.netlify.com/drop, or connect the repository. `netlify.toml` is included (build `npm run build`, publish `dist`).
- **Vercel:** `npx vercel deploy --prod` from this folder (the live copy is project `aporia-of-sovereignty` under the Aliyah team), or import the repository. `vercel.json` is included. To check a deployment, run `npx playwright test -c playwright.live.config.ts`.
- **Offline / classroom:** run `npm run build && npm run preview` on the presenting laptop. Fonts are bundled, so no internet connection is needed.

## Test

```bash
npm test                         # simulation unit tests (Vitest)
npx playwright install chromium  # once
npm run test:e2e                 # full playthroughs on desktop and mobile (Playwright)
npm run report                   # regenerate docs/PLAYTHROUGHS.md from the engine
```

## Documents

| Document | Contents |
|---|---|
| [docs/DESIGN.md](docs/DESIGN.md) | Game design and simulation architecture |
| [docs/SOURCE_LEDGER.md](docs/SOURCE_LEDGER.md) | Every mechanic → its textual basis → where it lives in code |
| [docs/CONTRIBUTION.md](docs/CONTRIBUTION.md) | The original philosophical contribution, briefly |
| [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md) | How to present the game to a seminar or professor |
| [docs/PLAYTHROUGHS.md](docs/PLAYTHROUGHS.md) | Five comparative civilizations, generated from the engine |
| [docs/LIMITATIONS.md](docs/LIMITATIONS.md) | Known limitations and unverified assumptions |

## Controls

Every control is a normal button and can be reached with the keyboard.

- **1–4** choose an option during a founder decision.
- **Enter** continues after a consequence.
- **C** opens the Commonplace Book (the philosophical companion).
- **H** opens the Chronicle.
- **Esc** closes a drawer.
- **Motion on/off** in the top bar turns animation off. The operating system's reduced-motion setting is also respected.

Progress saves automatically to the browser's local storage. Use **Continue** on the title screen to resume.

## Source layout

```
src/
  sim/        deterministic simulation (pure functions, seeded RNG)
    types.ts      state model: actual conditions, perceptions, culture, institutions
    beliefs.ts    population & belief model (the two layers of reality)
    engine.ts     founder phase: decisions, inquiries, winter dilemma, treasury, interludes
    citizen.ts    citizen phase: the Edict, realities, evidence, access rules, outcomes, traces
    analysis.ts   the final portrait, built from state and traces
    save.ts       local persistence and the comparison history
  content/    narrative and philosophical data
    acts.ts       the four acts and ten decisions
    events.ts     delayed consequences
    companion.ts  quotations, interpretations, source ledger
  ui/         React interface (map, founder desk, reversal, citizen notebook, revelation, portrait)
tests/        Vitest unit tests + playthrough report generator
e2e/          Playwright end-to-end tests
```
