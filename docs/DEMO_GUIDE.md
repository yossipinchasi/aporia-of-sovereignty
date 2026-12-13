# Demonstration guide

**Play online:** https://aporia-of-sovereignty.vercel.app


There are three ways to present the game: a **full playthrough** (about 15–20 minutes), a **demonstration** of about 8 minutes that starts at the reversal, and the **Laboratory**, a two-minute comparison of two constitutions under the same facts.

## Before you present

1. Run `npm run build && npm run preview` (or open the deployed URL). Fonts are bundled, so no internet connection is needed.
2. Use a desktop browser at 1280px wide or more, full screen, on a laptop with graphics acceleration (any recent Mac is fine). If the projector machine is old or the 3D city stutters, open the **Text edition** from the title screen: same game, no 3D.
3. Click once on the title screen to start the sound, then set the volume with **Esc**.
4. To start from a clean title screen, use the browser's private window or clear the site's storage.

## Option A: full playthrough (recommended if you have 15 minutes)

| Minute | Show | Say (in your own words) |
|---|---|---|
| 0–1 | Title, the three lines of narration, name the city | "You're asked to found a civilization." Don't mention the reversal. |
| 1–4 | **Act I.** Walk to the three counsellors in the square (**E**), then to the lectern. Open the Commonplace Book once (**C**) | "Each decree protects something and risks something." Press **G** once: "two columns, what is actually so and what citizens believe." |
| 4–6 | **Act II.** The harbour and the Lean Years. Watch the Harbour Board change after the charter | "This is where the columns first come apart: Machiavelli's eye and hand." |
| 6–8 | **Act III.** The Long Winter at the Highland Gate: share or keep, three months | "Each district's reasoning is sound. Together, they lose the winter. That's Hobbes, ch. XIII." |
| 8–10 | **Act IV.** The Night Lists and the Last Word at the Assembly Square; fund the treasury | "Locke: who judges the trustee?" |
| 10–11 | **The reversal.** The ledger lines are struck out, the generation passes, Ione Pell wakes | Say nothing. Let it land. Press **G**: the governance view is gone. |
| 11–15 | **Citizen.** Read the Edict. Visit one closed door (a terracotta marker) and two open ones. Open the journal (**J**), put two papers side by side | "Every door here is open or shut because of a choice I made as founder." |
| 15–18 | **The tour, the revelation, the portrait.** Let the camera visit each place | "Every stop is a dependency the simulation actually implements." End on the final question. |

## Option B: demonstration mode (about 8 minutes)

Title → **Demonstration**. Each preset plays the founder phase through the normal engine and drops you into the reversal, then into Ione Pell's street. Normal play and saves are not affected.

You can also fix the **underlying reality** for a demonstration. The default lets the simulation draw it as in a real game.

Suggested pairings:

- **"Unity and Security" + justified.** A centralised civilization whose Edict really was justified. It shows that the game does not punish centralisation by default. The archive is sealed, so the citizen can't confirm what turns out to be true.
- **"Records without Remedies" + justified.** The citizen can find out everything and can bind nothing. Here an informed public distrusts a government that was right (about 2 in 10 support it).
- **"Rights without Records" + pretext.** The citizen has the right of recall and no archive. The Assembly has the power to act and lacks the evidence.

## Option C: the Laboratory (about 2 minutes)

Title → **Laboratory**. Pick one underlying reality and two constitutions. For each, the Laboratory shows which doors the citizen finds open and shut and why, what evidence each can find, how much of the public supports the Edict, and which remedy is available. It answers the question "is it the institutions or the facts?" by holding the facts constant.

## Questions a professor may ask, and where the answers are

- *Are the quotations accurate?* → Every quotation was checked word for word against the Project Gutenberg texts of the same translations (saved in `sources/`, re-checked by `tests/quotes.test.ts`). They have **not** been checked against the course editions. See the Commonplace Book and `docs/SOURCE_LEDGER.md`.
- *Doesn't the game favour liberal institutions?* → `docs/PLAYTHROUGHS.md`. Also: the unit test "no option is free", the run on the granary, the Tribunal exposing an informant, recall during a real threat.
- *Is the ending scripted?* → The causal history is generated from `traces()` in `src/sim/citizen.ts`, and the six realities are drawn from weights computed from the civilization (shown in the portrait, section IX).
- *Where is Hobbes's regress?* → Act III, "Who Judges the Arbiter". The Companion cites ch. XXI (suits before the sovereign's own judges) and ch. XXIX (a judge above the sovereign).
