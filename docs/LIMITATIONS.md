# Limitations and unverified assumptions

This is an honest account of what has and has not been checked.

## Sources

- **The essay and the primary texts were not supplied with the project.** The project folder was empty. The account of the essay's argument follows the design brief's summary of it and should be checked against the essay.
- **Quotations were checked against Project Gutenberg, not against the course editions.** Every quotation in the companion was compared word for word with the public-domain Gutenberg texts of the same translations (Jowett's *Republic* #1497, Marriott's *Prince* #1232, *Leviathan* #3207, *Second Treatise* #7370), which are saved in `sources/`. `tests/quotes.test.ts` repeats that check automatically. Two *Republic* quotations were corrected in the process. The course's assigned editions were not supplied, so their translations, pagination and wording may differ; nothing has been checked against them. Stephanus and section numbers are standard.
- **Epigraphs.** The Act II epigraph is Marriott's wording (ch. XVIII) and Act IV's is an excerpt from §240. The Act I and Act III epigraphs are the game's own glosses, and are labelled as such, not as quotations.
- **Interpretive claims are ours.** Examples: the Court of the Sovereign is the option closest to Hobbes (Leviathan XXI, XXIX); the Flood-Stones lack the Republic's mobility clause; Locke's individual "appeal to heaven" applies only where no earthly judge exists. These are defensible readings, not settled ones.

## The model

- **The numbers are not measurements.** The simulation is a thought experiment. Its coefficients (how much a sealed archive raises official "spin", for example) are design judgments that have not been calibrated against anything.
- **A contestable assumption is built into the odds of the final reality.** Misuse of power and concentration raise the chance that the Edict is a pretext, and accountability lowers it. Capacity, concentration (better intelligence) and real threat raise the chance that it is justified. As a result, a centralised city with sealed records still has pretext as its likeliest *single* reality (about 27% in the reference playthrough), although "justified" is nearly as likely. A Hobbesian could reasonably object that this builds Locke's "lions" (§93) into the dice. The portrait shows the odds for each civilization so that the assumption is visible rather than hidden.
- **Ten decisions cannot represent the full range of constitutional design.** The game is deliberately limited to the four thinkers' problems.
- **The 3D city is schematic.** Buildings, people and props are built from simple shapes in code. There are no textures, recorded voices or motion-captured animation, and people do not have facial expressions. The crowd walks along fixed routes and does not react to events beyond what each act sets up.
- **The citizen is always the same person** (Ione Pell, River Ward), and the final controversy is always the Harbour Edict. What varies is the reality behind it and the institutions around it. More controversies would improve replay value.
- **Belief dynamics are simple.** Groups mix the actual and the reported according to their access to information, and education sets their frame. There are no individual citizen agents and no social network.

## Testing

Verified in this build (12 December 2026):

- `npx tsc -b` and `npm run build` succeed.
- `npm test` passes: 87 unit tests (2 report generators skipped by design). They cover the simulation (determinism, information hiding, five comparative strategies, no free options, honest disclosure that can backfire, traces citing only decisions that were made), the quotations against the saved Gutenberg texts, the source ledger, the physical city (every door walkable and reachable), and every character and object placed in the world, for every preset strategy and every step (`tests/scene.test.ts`).
- `npx playwright test` passes, 23 tests, on desktop Chrome (1440×900), an emulated Pixel 7, and desktop Firefox:
  - the **game edition** played from the title screen to the final portrait: walking to each counsellor, pressing E, sealing every decree, the winter, the treasury, the years passing, the reversal, the Edict, the investigation, the journal, the final decision, the revelation tour and the portrait, with no page errors (`e2e/game.spec.ts`). The test moves the player next to each target through a test hook rather than steering with the keys; walking, collision and path-finding are exercised by the click-to-walk code but not by an automated steering test.
  - the demonstration and the laboratory.
  - the **text edition** (`?edition=text`): two complete playthroughs and save/resume.
- **Accessibility:** axe-core (WCAG 2.0/2.1 A and AA) reports zero violations on every phase of the text edition and on the game edition's title, about, naming, in-game HUD, dialogue, pause, governance and laboratory screens. The 3D scene itself is a canvas: a screen-reader user should use the text edition, which is linked from the title screen.
- **Frame rate:** about 60 frames per second on an Apple M3 in Chromium. In a software renderer (no GPU) it falls to about 2, and the game then turns off shadows and lowers resolution automatically. That is still slow: on a machine without graphics acceleration, use the text edition.
- **Deployment:** live at https://aporia-of-sovereignty.vercel.app. The game-edition playthrough, the demonstration, the laboratory and the text-edition playthroughs pass against the live site on desktop and an emulated phone (14 tests, `npx playwright test -c playwright.live.config.ts e2e/game.spec.ts e2e/play.spec.ts`).
- **Printing:** the portrait was rendered to a Letter-size PDF in Chromium and inspected (text edition).

Not verified:

- **Safari (WebKit).** Playwright's WebKit build would not launch on this machine (macOS 14), so Safari and iOS have not been tested by machine. Open the link on an iPhone or in Safari once before presenting.
- **Real touch devices.** The on-screen joystick and E button were tested in an emulated phone, not on a physical one.
- **Sound.** The procedural audio was not listened to by a person during testing; automated tests cannot judge it.
- **Screen readers.** No one has played either edition with VoiceOver or NVDA.
- **Playthrough length.** The 12–20 minute target is an estimate from the amount of reading and walking, not a timed play session with real players.
- **Physical printing.** The PDF render was checked. A printout on paper was not.
