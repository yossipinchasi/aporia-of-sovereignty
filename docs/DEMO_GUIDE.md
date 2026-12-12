# Demonstration guide

**Play online:** https://aporia-of-sovereignty.vercel.app


There are two ways to present the game: a **full playthrough** (12–15 minutes), or a **demonstration** of about 8 minutes that skips the founder phase.

## Before you present

1. Run `npm run build && npm run preview` (or open the deployed URL). Fonts are bundled, so no internet connection is needed.
2. Use a desktop browser at 1280px wide or more, full screen.
3. To start from a clean title screen, use the browser's private window or clear the site's storage.

## Option A: full playthrough (recommended if you have 15 minutes)

| Minute | Show | Say (in your own words) |
|---|---|---|
| 0–1 | Title and opening narration; name the city | "You're asked to found a civilization." Don't mention the reversal. |
| 1–4 | **Act I.** Open the Commonplace Book once (**C**) on the Tale of the Flood-Stones | "Each decision protects something and risks something. Notice the ledger has two columns: what is actually so, and what citizens believe." |
| 4–6 | **Act II.** The Lean Years | "This is where the columns first come apart: Machiavelli's eye and hand." |
| 6–8 | **Act III.** Play the Long Winter honestly | "Each district's reasoning is sound. Together, they lose the winter. That's Hobbes, ch. XIII." |
| 8–9 | **Act IV.** Night Lists, Last Word | "Locke: who judges the trustee?" |
| 9–10 | **The reversal.** Let the ledger lines disappear | Say nothing. Let it land. |
| 10–13 | **Citizen.** Click a closed building on the map, then an open one | "Every door here is open or shut because of a choice I made as founder." |
| 13–15 | **Revelation, then the portrait.** Click a node in the causal diagram | "Every line here is a dependency the simulation actually implements." End on the final question. |

## Option B: demonstration mode (about 8 minutes)

Title → **Demonstration**. Each preset plays the founder phase through the normal engine and stops at the reversal. Normal play is not affected.

You can also fix the **underlying reality** for a demonstration. The default lets the simulation draw it as in a real game.

Suggested pairings:

- **"Unity and Security" + justified.** A centralised civilization whose Edict really was justified. It shows that the game does not punish centralisation by default. The archive is sealed, so the citizen can't confirm what turns out to be true.
- **"Records without Remedies" + justified.** The citizen can find out everything and can bind nothing. Here an informed public distrusts a government that was right (about 2 in 10 support it).
- **"Rights without Records" + pretext.** The citizen has the right of recall and no archive. The Assembly has the power to act and lacks the evidence.

## Questions a professor may ask, and where the answers are

- *Are the quotations accurate?* → Commonplace Book › "On quotations" and `docs/SOURCE_LEDGER.md`. Every quotation is marked for verification against the course edition.
- *Doesn't the game favour liberal institutions?* → `docs/PLAYTHROUGHS.md`. Also: the unit test "no option is free", the run on the granary, the Tribunal exposing an informant, recall during a real threat.
- *Is the ending scripted?* → The causal history is generated from `traces()` in `src/sim/citizen.ts`, and the six realities are drawn from weights computed from the civilization (shown in the portrait, section IX).
- *Where is Hobbes's regress?* → Act III, "Who Judges the Arbiter". The Companion cites ch. XXI (suits before the sovereign's own judges) and ch. XXIX (a judge above the sovereign).
