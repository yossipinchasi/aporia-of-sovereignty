# The Aporia of Sovereignty

**Play online:** https://aporia-of-sovereignty.vercel.app


*Who Judges the Judge?*

A philosophical strategy game by **Yossi Pinchasi**, made for Contemporary Civilization at Columbia University. It accompanies the essay *Who Judges the Judge?* on Plato, Machiavelli, Hobbes and Locke.

It is a third-person 3D game. You walk a low-poly Mediterranean city, speak with its people, read the evidence, and seal decrees at the lectern. As the decades pass, the city's buildings rise or fall with the institutions you choose.

You found a city across three generations. You decide who rules, what children learn, what the records keep, who holds the sword, and who may judge those who hold it. Then the founder's era ends, and you are born into that city as an ordinary citizen. You have to judge a contested act of government using only the education, records, courts and remedies you created.

A first playthrough takes roughly 15 to 20 minutes (an estimate, not timed with players). It needs no account, no network connection after loading, and no AI service.

There are two editions in one site. The **game edition** is the default. The **text edition** (`?edition=text`, or "Text edition" on the title screen) is the original card-and-map version, with the same simulation and the same save. It is the accessible route for keyboard-only and screen-reader players, and for machines without graphics acceleration.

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
npm test                         # unit tests: simulation, quotations, ledger, city layout, placement (Vitest)
npx playwright install chromium firefox  # once
npm run test:e2e                 # full playthroughs of both editions, desktop, phone and Firefox, plus axe audits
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
| [docs/INTERPRETATION.md](docs/INTERPRETATION.md) | The reading of each text that the game relies on |
| [docs/LIMITATIONS.md](docs/LIMITATIONS.md) | Known limitations, test results, and what was not verified |

## Controls (game edition)

| Key | Action |
|---|---|
| **W A S D** or arrows | walk (camera-relative); hold **Shift** to run |
| **mouse drag**, **Q / R** | turn the camera; **wheel** zooms |
| **click on the ground** | walk there; clicking a person walks to them and speaks |
| **E** | speak, read, continue a conversation |
| **G** | the governance view: the ledger and the treasury (founder only) |
| **J** | the journal: evidence, side-by-side comparison, your judgment (citizen) |
| **C** | the Commonplace Book (the philosophical companion) |
| **H** | the Chronicle |
| **1–4** | pick an option on a decree; **1 / 2** share or keep in the winter |
| **Esc** | pause: volume, mute, reduced motion, controls, save and quit |

On a phone, a joystick appears bottom left and an **E** button bottom right. The objective is always written top left, and the minimap marks it with a pulse.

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
  game/       the game edition (React Three Fiber)
    GameApp.tsx   title, opening narration, naming, demonstration, laboratory, about
    Play.tsx      the in-game controller: phases → scenes, cinematics, interactions, HUD
    layout.ts     the city's geography, walk grid, A* path-finding, collision
    World.tsx     terrain, river, sea, houses, sky, light, snow
    Buildings.tsx institutions as buildings whose form follows the state
    Person.tsx    procedural people and their animation
    Scene.tsx     player, camera, pointer controls, proximity, crowd
    quests.ts     the simulation state → characters, objects and the objective
    ui.tsx        dialogue, decree, winter, governance, journal, edict, pause
    Hud.tsx       objective, minimap, prompt, touch controls
    labels.tsx    nametags projected over the scene
    audio.ts      procedural sound (Web Audio), with mute and volume
    Lab.tsx       the Laboratory: one reality, two constitutions
  ui/         the text edition (map, founder desk, reversal, citizen notebook) and the shared revelation and portrait
tests/        Vitest unit tests + playthrough report generator
e2e/          Playwright end-to-end tests
```
