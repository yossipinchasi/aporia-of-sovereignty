# Limitations and unverified assumptions

This is an honest account of what has and has not been checked.

## Sources

- **The essay and the primary texts were not supplied with the project.** The project folder was empty. The account of the essay's argument follows the design brief's summary of it and should be checked against the essay.
- **No quotation has been verified against the course editions.** Quotations come from public-domain translations (Jowett, Marriott, the 1651 *Leviathan*, the 1690 *Second Treatise*), reproduced from memory of those texts. An independent review pass agreed with their wording, but neither pass is a check against the books. Every quotation is marked *verify* in the game and in `docs/SOURCE_LEDGER.md`. Stephanus numbers and section numbers are standard, but translations can divide lines slightly differently.
- **Interpretive claims are ours.** Examples: the Court of the Sovereign is the option closest to Hobbes (Leviathan XXI, XXIX); the Flood-Stones lack the Republic's mobility clause; Locke's individual "appeal to heaven" applies only where no earthly judge exists. These are defensible readings, not settled ones.

## The model

- **The numbers are not measurements.** The simulation is a thought experiment. Its coefficients (how much a sealed archive raises official "spin", for example) are design judgments that have not been calibrated against anything.
- **A contestable assumption is built into the odds of the final reality.** Misuse of power and concentration raise the chance that the Edict is a pretext, and accountability lowers it. Capacity, concentration (better intelligence) and real threat raise the chance that it is justified. As a result, a centralised city with sealed records still has pretext as its likeliest *single* reality (about 27% in the reference playthrough), although "justified" is nearly as likely. A Hobbesian could reasonably object that this builds Locke's "lions" (§93) into the dice. The portrait shows the odds for each civilization so that the assumption is visible rather than hidden.
- **Ten decisions cannot represent the full range of constitutional design.** The game is deliberately limited to the four thinkers' problems.
- **The citizen is always the same person** (Ione Pell, River Ward), and the final controversy is always the Harbour Edict. What varies is the reality behind it and the institutions around it. More controversies would improve replay value.
- **Belief dynamics are simple.** Groups mix the actual and the reported according to their access to information, and education sets their frame. There are no individual citizen agents and no social network.

## Testing

Verified in this build:

- `npm run build` succeeds.
- `npm test` passes: 26 unit tests over the simulation, including determinism, information hiding, five comparative strategies, no free options, honest disclosure that can backfire, and traces citing only decisions that were actually made.
- `npm run test:e2e` passes on desktop Chrome (1440×900), an emulated Pixel 7, and desktop Firefox. It covers two complete click-through playthroughs, save and resume, and demo mode.
- **Accessibility:** an automated axe-core audit (WCAG 2.0/2.1 A and AA) of every phase reports zero violations. The palette's gold and terracotta are darkened or lightened when used as text to reach AA contrast; the original hex values are kept for rules, fills and ornaments.
- **Deployment:** live at https://aporia-of-sovereignty.vercel.app. The same playthrough suite passes against the live site, on desktop and mobile (`npx playwright test -c playwright.live.config.ts`).
- **Printing:** the portrait was rendered to a Letter-size PDF in Chromium (7 pages) and inspected.

Not verified:

- **Safari (WebKit).** Playwright's WebKit build would not launch on this machine (macOS 14), so Safari and iOS have not been tested by machine. The game uses only standard SVG and CSS. Open the link on an iPhone or in Safari once before presenting.
- **Screen readers.** The automated audit covers roles, labels and contrast, but no one has played the game with VoiceOver or NVDA.
- **Physical printing.** The PDF render was checked. A printout on paper was not.
