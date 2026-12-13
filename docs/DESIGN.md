# Game design and simulation

## The premise as a mechanic

The game makes one argument through play: **founding a government also means founding the conditions under which that government will later be judged.** The player builds those conditions as founder. Then the player becomes a citizen and has to judge under them. The reversal is not a cutscene. The citizen's screen is generated from the founder's institutions:

| Founder built… | …so the citizen finds |
|---|---|
| Curriculum (civic / open / disputation) | whether a *method for weighing opposed accounts* exists (the "Weigh the accounts" action), and how neighbours frame authority |
| Founding story (sacred / framed / records / shelved) | whether the Edict can borrow the story's authority, and how much it raises public support |
| Records (open / state / sealed / broadsheets) | whether the archive opens, opens on petition to the government's own clerks, stays shut, or doesn't exist at all |
| Treasury funding for records | whether the archive, even when open, actually holds the documents |
| Harbour charter | whether the independent pilots' logs are in hands willing to show them |
| Sovereign form | who issues the Edict |
| Court | whether there is anywhere to petition, and whether it can rule against the government |
| Oversight of the Watch | whether a Watch sergeant will talk to you |
| Emergency powers | whether the assemblies are suspended while the Edict is in force |
| Remedy | what a lawful challenge actually *is* (binding review, recall, an election in four years, or a petition) |

## Structure (≈ 15–20 minutes in the game edition, 10–15 in the text edition; estimates)

1. **Opening.** Narration, then you name the city.
2. **Act I, The Founding (Plato).** Who governs; what the Academy teaches; the Tale of the Flood-Stones.
3. **Act II, The Price of Power (Machiavelli).** The harbour charter (the people vs. the great houses); the Lean Years (disclose or manage appearances); the House of Records.
4. **Act III, The Crisis of Order (Hobbes).** *The Long Winter*, a three-month coordination dilemma between districts, followed by the form of the common power and the question of who judges the arbiter.
5. **Act IV, The Limits of Trust (Locke).** The Night Lists (who investigates the Watch; emergency powers); the Last Word (remedies).
6. **The reversal.** The founder's ledger is withdrawn line by line ("No longer available to you"). You are born as Ione Pell, a copyist whose uncle has just been detained under the Harbour Edict.
7. **The citizen's investigation.** You have five days of attention. You state a provisional judgment, investigate, rate sources, revise, and then act.
8. **The revelation.** What happened, what was reported, what was believed, what you could discover, what remained uncertain, and what you concluded, followed by a causal history generated from traces.
9. **The Civilization You Created.** A printable portrait with an interactive causal diagram, the philosophers, and a comparison across replays.

Each act ends with a **treasury** allocation (4–8 measures depending on prosperity, split across Watch, Academy, Market and Records), then a **generational interlude** in which delayed consequences fire.

## The founder's turn

For each decision the founder reads the situation and **counsel** from recurring characters, then may make two of three **inquiries** (privileged investigations that reveal hidden facts). The founder then chooses an option. Each option is labelled with what it **protects** and what it **risks**. The consequence shows what happened, what people in the streets say about it (which is often different), and the change in both columns of the **Founder's Ledger**.

## The two layers of reality (`sim/beliefs.ts`)

- **Layer A, actual conditions:** security, prosperity, equity, stability, concentration of power, misuse of power, education quality, completeness of records, state capacity, threat.
- **Layer B, perception:** perceived security, prosperity and fairness, trust, belief in institutions, awareness of misuse, and confidence in public information.

Eight citizen groups each have a population weight, practical access to information, trust, belief, voice and dependence. Each group's perception is a mixture of actual conditions and the **official account**, weighted by its access:

```
perceived = access × actual + (1 − access) × (actual + officialSpin)
```

`officialSpin` comes from the founder's choices: managed disclosure, sealed or state records, a sacred founding story, internal oversight and standing emergency powers all raise it. Access depends on the records regime, oversight, the completeness of the record and habits of inquiry. A free press raises access and adds noise. **Education sets each group's frame** (civic, critical or mixed), and the frame changes how strongly awareness of misuse lowers trust. Trust moves toward a target made of how well the group's interests are actually served, how secure it feels, civic cohesion (for civic frames), and awareness of misuse.

Effects use **diminishing returns near the bounds** (`soft()` in `state.ts`), so no institution can simply max out a value.

## The Long Winter (`engine.ts › winterMove`)

Each month the player shares or keeps the Highlands' grain and watchmen. A district that keeps gets +2. Every *other* district that shares adds +1.5. Keeping therefore dominates for each district taken alone, while all three sharing (3 each) beats all three keeping (2 each). The River Ward and the Harbour reason for themselves. Their first move depends on earlier history (cohesion; whether the Houses hold the charter). After that they reciprocate, and once betrayed they keep. Raids exploit the gaps, and their results feed into security, prosperity and threat.

## The citizen phase (`sim/citizen.ts`)

**The underlying reality** is one of six: *justified*, *excessive*, *mistaken*, *pretext*, *conflicting*, *unknowable*. It is drawn with a seeded RNG from weights computed from the civilization: misuse of power and concentration raise *pretext*, accountability lowers it; capacity and honesty raise *justified*; a thin record raises *unknowable*; institutional pluralism raises *conflicting*. The government is not secretly guilty by default. The tests check that pretext stays rare in accountable cities and that a centralized city can produce a justified Edict.

**Actions** cost days of attention: the press, the archive (2 days), Hal Pell's household, a Watch sergeant, the pilots' logs, the Academy library, a petition to the court (2 days), the Assembly debate, the market, and comparing accounts. Availability and content depend on institutions, as in the table above. An unavailable action can still be *attempted*, and the attempt is recorded, because finding a door shut is part of the experience.

**Evidence** carries a hidden reliability (*sound*, *partial*, *unreliable*, *framing*) and a hidden "bearing" on each hypothesis. The citizen screen renders only `citizenView()`, which contains neither of these and no Layer-A values. A unit test checks this.

**Judgment** is recorded at the start (provisional), at every revision, and at the end, each time with a self-reported confidence. The player can mark any source as credible or doubtful.

**Final actions:** speak for the Edict, comply silently, withhold judgment and demand evidence, a lawful challenge (whose form depends on the remedy), or join an unlawful blockade. Outcomes depend on the reality, the action, the institutions and public opinion. No action is always right. Supporting a justified Edict, for example, is the best-grounded choice in some civilizations.

## The revelation and portrait (`sim/analysis.ts`)

Every causal statement at the end comes from `traces()`. A trace is recorded only where the code actually makes the citizen's situation depend on a founding choice, and each one is marked by whether the player encountered it. The portrait adds a narrative history, the trade-off table, achievements and vulnerabilities (thresholds over actual conditions), a bar chart of the gap between actual conditions and perception, information access, means of accountability, the odds of each reality in *this* civilization, reflections on each choice in relation to the four thinkers, and a comparison table of past civilizations stored locally. There is no score.

## Determinism and testing

The engine is pure functions over a `GameState` with a seed. `playStrategy()` drives the same functions the interface calls, which gives:

- unit tests across five strategies (`tests/sim.test.ts`): determinism, every decision affecting later events, information hiding, distinct access across strategies, every reality reachable, no reality dominating, traces citing only decisions that were made;
- the generated comparison report (`docs/PLAYTHROUGHS.md`);
- demo-mode presets that show the reversal without changing normal play.

## The game edition (`src/game/`)

The game edition is a layer over the same simulation. Nothing in `src/sim/` knows that there is a 3D city: every action in the world calls the same pure functions as the text edition (`choose`, `inquire`, `winterMove`, `allocate`, `takeAction`, `recordJudgment`, `decide`), so the two editions share saves and tests.

**From state to world.** `quests.ts › scene(state, progress)` turns the current state into the people, objects and objective of the moment: the counsellors of the current decision standing at the decision's place, inquiry scrolls at the landmarks they concern, the lectern, and in the citizen phase the keeper of each investigation (the archivist, the harbourmaster, the watch sergeant…), each marked open, closed or done according to `actionStatus`. A closed door is still visited: the keeper explains why it is closed, and the attempt is recorded, because finding a door shut is itself evidence about the civilization.

**The city remembers.** `Buildings.tsx` draws each institution from the state. A Protector's Hall is a keep with a tower, a Council's has a colonnade, an Assembly's is open steps. A sealed archive is barred, an open one has reading tables. The Tribunal is a ruin, a court in the Hall's shadow, or a temple on its own steps. The watch tower appears in the second era and a brazier burns under standing emergency powers. Houses multiply with prosperity, and snow falls in the Long Winter. When a building changes, it rises out of the ground, so the player sees the consequence of the decree before reading it.

**Movement.** `layout.ts` rasterises the city into a 0.5-unit walk grid (buildings, water, walls, market stalls). The player slides along walls; clicks are routed with A* and string-pulled into straight segments. `tests/layout.test.ts` and `tests/scene.test.ts` check that every door, person and object is on walkable, reachable ground for every preset strategy at every step.

**Modes.** On the ground the camera follows the player. **G** lifts it into the governance view (the founder's ledger and treasury, with the institutions named over the city), and that view is taken away at the reversal. Consequences, the passing of years and the final tour are camera cinematics over the real city.

**Sound.** `audio.ts` synthesises everything with Web Audio: the sea, wind, a drone and plucked strings in D Dorian, bells, footsteps, paper. No recorded assets are used.

**Rendering cost.** About 60 fps on an Apple M3. The houses are instanced, materials are shared, and `PerformanceMonitor` drops shadows and resolution on slow machines.
