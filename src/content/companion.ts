/**
 * The philosophical companion and source ledger.
 *
 * QUOTATION POLICY. Quotations are given only where the wording is taken
 * from a named public-domain translation (Jowett's Plato, Marriott's
 * Machiavelli, the 1651 text of Leviathan, the 1690 text of the Second
 * Treatise as commonly reprinted). Each one carries `verify: true` because
 * none could be checked here against the course's own editions: wording and
 * pagination differ between translations, and the reviewer should
 * confirm each line against the assigned text. Where exact wording was not
 * certain, the entry gives a clearly labelled paraphrase instead.
 * No fictional dialogue is attributed to any historical author.
 */

export interface Quote {
  text: string
  source: string // translation / edition
  verify: boolean
}

export interface CompanionEntry {
  id: string
  thinker: 'Plato' | 'Machiavelli' | 'Hobbes' | 'Locke' | 'Synthesis'
  work: string
  ref: string
  quotes: Quote[]
  paraphrase?: string
  argument: string
  mechanic: string
  distinction: string
}

const JOWETT = 'Plato, Republic, tr. B. Jowett (public domain)'
const MARRIOTT = 'Machiavelli, The Prince, tr. W. K. Marriott, 1908 (public domain)'
const LEV = 'Hobbes, Leviathan, 1651 (original spelling)'
const LOCKE = 'Locke, Second Treatise of Government, 1690 (public domain text)'

export const COMPANION: CompanionEntry[] = [
  {
    id: 'plato-moderation',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Book IV, 431d–432b; 441e–442d',
    quotes: [
      {
        text: 'And if there be any one city in which the rulers and subjects will be agreed as to the question who are to rule, that again will be our State?',
        source: JOWETT + ', 431d–e',
        verify: true,
      },
      {
        text: '…temperance is the agreement of the naturally superior and inferior, as to the right to rule of either, both in states and individuals.',
        source: JOWETT + ', 432a',
        verify: true,
      },
    ],
    argument:
      'For Plato, moderation is agreement between the parts of the city about which part should rule. Ruling well needs knowledge. Recognising who should rule is a different task, and it does not need the same knowledge. The city is moderate when those who do not rule accept rule by those fit to do it.',
    mechanic:
      'The first decision asks you who should rule. The trade-off it models is between qualification and recognition. Examined Guardians raise the state’s real capacity but lower participation and the workers’ trust. An Assembly raises participation at the cost of stability. The ledger keeps “what the state can do” separate from “what citizens believe about it”.',
    distinction:
      'Plato’s answer depends on a substantive account of knowledge and virtue that the game doesn’t model. The game takes only the structural point: being fit to govern and being recognised as fit are different things. It doesn’t claim Plato would endorse any of the four options as offered.',
  },
  {
    id: 'plato-education',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Books III–IV (education of the guardians; 441e–442d on the harmony of the soul)',
    quotes: [
      {
        text: 'And would you not say that he is temperate who has these same elements in friendly harmony, in whom the one ruling principle of reason, and the two subject ones of spirit and desire are equally agreed that reason ought to rule, and do not rebel?',
        source: JOWETT + ', 442c–d',
        verify: true,
      },
    ],
    argument:
      'In the Republic, education shapes what citizens find natural, including their sense of who ought to rule. Agreement in the city and agreement in the soul are produced partly by formation, not only by argument.',
    mechanic:
      'The Academy decision sets the frame through which every group in the simulation reads authority: civic, critical, or mixed. In the citizen phase that frame is still at work. It decides whether you have a method for weighing opposed accounts, and how your neighbours interpret the Edict.',
    distinction:
      'Plato does not offer a choice between “civic” and “open” schooling, and the three curricula are our invention. The essay’s point, which the game turns into a mechanic, is that the institutions that form judgment also shape how authority will later be judged.',
  },
  {
    id: 'plato-myth',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Book III, 414b–415d (the myth of the metals)',
    quotes: [
      {
        text: 'How then may we devise one of those needful falsehoods of which we lately spoke—just one royal lie which may deceive the rulers, if that be possible, and at any rate the rest of the city?',
        source: JOWETT + ', 414b–c',
        verify: true,
      },
      {
        text: 'Citizens, we shall say to them in our tale, you are brothers, yet God has framed you differently.',
        source: JOWETT + ', 415a',
        verify: true,
      },
      {
        text: 'Not in the present generation, he replied; there is no way of accomplishing this; but their sons may be made to believe in the tale, and their sons’ sons, and posterity after them.',
        source: JOWETT + ', 415c–d',
        verify: true,
      },
    ],
    argument:
      'The myth gives the city a shared origin and gives each class its place. Plato expects the founders themselves not to believe it, but later generations might. The difficulty the essay draws out is that the myth can produce sincere agreement with an arrangement without showing that the arrangement deserves it.',
    mechanic:
      'The Tale of the Flood-Stones is an original analogue. Teaching it as sacred raises cohesion and the workers’ belief in government, and lowers inquiry. Three acts later, the Edict uses the Tale’s language and the Tale measurably raises public support for it. As in 415c–d, the generation that believes is not the generation that chose.',
    distinction:
      'The game doesn’t treat the Tale as plain propaganda: it gives each station real honour, and it can hold a frightened people together. Plato’s myth serves a city he believes is substantively just. It also contains a clause the Tale lacks: children are to be moved between classes according to the metal in their souls, whatever their parents’ metal (415b–c). The Flood-Stones, assigned by inherited landholding, are closer to the hereditary corruption of that myth than to the myth itself. That difference is part of what a citizen would need to be able to see.',
  },
  {
    id: 'mach-humours',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter IX',
    quotes: [
      {
        text: '…the people do not wish to be ruled nor oppressed by the nobles, and the nobles wish to rule and oppress the people…',
        source: MARRIOTT + ', ch. IX',
        verify: true,
      },
    ],
    paraphrase:
      'Paraphrase, ch. IX: the people’s aim is more honest than the nobles’, since the nobles want to oppress and the people only want not to be oppressed. A ruler who has the people as friends is more secure.',
    argument:
      'Machiavelli takes the people’s interests seriously because a ruler cannot safely ignore them. Popular support rests partly on whether the ruler actually protects people from domination.',
    mechanic:
      'The Harbour Charter sets the Houses (growth, dependence) against the ferrymen (protection from domination). The choice shapes equity, the trust of each group, and, generations later, whether the pilots’ logs are in hands willing to show them to a citizen.',
    distinction:
      'The game doesn’t reduce Machiavelli to cynicism. This decision is about real interests and real protection. Appearance comes next.',
  },
  {
    id: 'mach-appearance',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter XVIII (and XVII–XIX)',
    quotes: [
      {
        text: 'Men judge generally more by the eye than by the hand, because it belongs to everybody to see you, to few to come in touch with you. Every one sees what you appear to be, few really know what you are…',
        source: MARRIOTT + ', ch. XVIII',
        verify: true,
      },
    ],
    argument:
      'Seeing a ruler is not knowing one. The limit on popular judgment is not only what people can understand but what they have the chance to know. A ruler can win support by actually serving the people, by managing how things look, or by both.',
    mechanic:
      'The Lean Years is where the two layers of the simulation first come apart. Reassuring the public raises perceived security while actual prosperity falls and corruption rises. Telling the truth costs trust now. The founder’s ledger shows both columns. The citizen, later, sees only one.',
    distinction:
      'Machiavelli doesn’t say a ruler should always deceive, and the game doesn’t punish reassurance automatically. Reassurance prevents a panic that hurts the poorest. Its cost is a precedent: official accounts are flattering for the rest of the game.',
  },
  {
    id: 'mach-records',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter XVIII (the eye and the hand), read with the essay’s synthesis',
    quotes: [],
    paraphrase:
      'Paraphrase, ch. XVIII: the few who know what a ruler really is do not dare oppose the opinion of the many, who are backed by the majesty of the state.',
    argument:
      'If few can “touch” the ruler, the institutions that decide who gets to touch matter a great deal. The essay argues that this is where Machiavelli’s problem of perception becomes an institutional question.',
    mechanic:
      'The House of Records decides what the citizen can find out generations later: an open archive, a petition to the government’s own clerks, a sealed door, or a crowd of unverifiable broadsheets. None of these is free of cost.',
    distinction:
      'Machiavelli does not discuss archives. This decision is the game’s own extension of his eye-and-hand distinction, prompted by the essay.',
  },
  {
    id: 'hobbes-war',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XIII–XIV',
    quotes: [
      {
        text: 'Hereby it is manifest, that during the time men live without a common Power to keep them all in awe, they are in that condition which is called Warre; and such a warre, as is of every man, against every man.',
        source: LEV + ', ch. XIII',
        verify: true,
      },
      {
        text: '…and the life of man, solitary, poore, nasty, brutish, and short.',
        source: LEV + ', ch. XIII',
        verify: true,
      },
    ],
    argument:
      'For Hobbes the problem is not simply that people reason badly. Judgments that are reasonable one by one (keep your grain, arm your own watch) add up to a ruinous result when there is no common power.',
    mechanic:
      'The Long Winter is a three-month coordination dilemma. Keeping your grain pays better whatever the other districts do, yet three districts that all share do better than three that all keep. The other districts reason as you do. You feel the case for a common power before you are asked to create one.',
    distinction:
      'Hobbes develops the state of nature chiefly among individuals, though he applies the same logic to sovereigns “in the posture of Gladiators” (ch. XIII) and to families (ch. XVII). The game uses districts, and the payoffs are illustrative, not derived from the text.',
  },
  {
    id: 'hobbes-sovereign',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XVII–XVIII',
    quotes: [
      {
        text: 'And Covenants, without the Sword, are but Words, and of no strength to secure a man at all.',
        source: LEV + ', ch. XVII',
        verify: true,
      },
      {
        text: 'I Authorise and give up my Right of Governing my selfe, to this Man, or to this Assembly of men, on this condition, that thou give up thy Right to him, and Authorise all his Actions in like manner.',
        source: LEV + ', ch. XVII',
        verify: true,
      },
    ],
    argument:
      'People can disagree about what to do and still agree about who decides. Authorising a common power lets disagreements end in binding decisions. Hobbes allows that the sovereign may be “one Man” or “an Assembly”. What matters is that its decisions bind.',
    mechanic:
      'A Lord Protector, a High Council and a League each settle the winter’s dilemma in a different way. The Protector does it most effectively and concentrates power the most. The League preserves local self-government and lets some of the old dilemma back in. All three are defensible.',
    distinction:
      'A Hobbesian sovereign is not the same as a tyrant, and binding authority is not a claim of moral infallibility. The game gives centralised authority real successes: fewer raids, greater capacity, longer peace. The Protector and the High Council are both sovereigns in Hobbes’s sense (“one Man, or … an Assembly”). The League is not: Hobbes counts divided sovereign power among the things that weaken a commonwealth (ch. XXIX), and the game includes it as the alternative he rejects.',
  },
  {
    id: 'hobbes-judge',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XVIII (judicature), XXI (suits against the sovereign), XXIX (a judge above the sovereign); compare Locke §13',
    quotes: [],
    paraphrase:
      'Paraphrase. Ch. XVIII: the right of judicature (hearing and deciding all controversies) belongs to the sovereign. Ch. XXI: a subject who has a controversy with the sovereign about a debt or right may sue him before judges the sovereign appoints. Ch. XXIX: to set a judge above the sovereign is to set up a new sovereign, and so on without end.',
    argument:
      'Hobbes does not deny subjects a hearing against the sovereign. In ch. XXI they may sue before judges the sovereign itself appoints. What he denies is a judge *above* the sovereign. Ch. XXIX argues that such a judge would only be a new sovereign, and the question of who judges it would begin a regress back toward the original condition.',
    mechanic:
      'The common power stands accused of wronging the Highlands. You decide whether its own word is final, whether a court it appoints hears the case, or whether an independent Tribunal can rule against it. This decides, generations later, whether a citizen has anywhere to take a petition.',
    distinction:
      'The option closest to Hobbes is the Court of the Sovereign: a real hearing, with the final word kept in one place. “The Sovereign’s Word is Final” is stricter than Hobbes, because it offers no hearing at all. The Independent Tribunal is the second judge that ch. XXIX warns against. The game does not imply that independent courts escape the regress.',
  },
  {
    id: 'locke-trust',
    thinker: 'Locke',
    work: 'Second Treatise of Government',
    ref: '§13; §§87–94; §149; §222',
    quotes: [
      {
        text: '…civil government is the proper remedy for the inconveniencies of the state of nature, which must certainly be great where men may be judges in their own case…',
        source: LOCKE + ', §13',
        verify: true,
      },
      {
        text: 'This is to think, that men are so foolish, that they take care to avoid what mischiefs may be done them by pole-cats, or foxes; but are content, nay, think it safety, to be devoured by lions.',
        source: LOCKE + ', §93',
        verify: true,
      },
      {
        text: '…the legislative being only a fiduciary power to act for certain ends, there remains still in the people a supreme power to remove or alter the legislative, when they find the legislative act contrary to the trust reposed in them…',
        source: LOCKE + ', §149',
        verify: true,
      },
    ],
    argument:
      'Setting up government does not remove the human partiality that made government necessary. A ruler who is the final judge of his own conduct recreates the problem political society was meant to solve. Power is held in trust.',
    mechanic:
      'The Night Lists ask who investigates the Watch. The options are: the sovereign itself, judges in closed session, the public, or no one (amnesty). Each produces a different Watch generations later. One sergeant will talk to you and another will not, and the assemblies are either open or suspended.',
    distinction:
      'Locke does not license disobeying every law one disagrees with. He separates ordinary mismanagement from a serious breach of trust. Public exposure in the game has real security costs.',
  },
  {
    id: 'locke-judge',
    thinker: 'Locke',
    work: 'Second Treatise of Government',
    ref: '§§240–243; compare §225',
    quotes: [
      {
        text: 'Here, it is like, the common question will be made, Who shall be judge, whether the prince or legislative act contrary to their trust? … To this I reply, The people shall be judge…',
        source: LOCKE + ', §240',
        verify: true,
      },
      {
        text: '…revolutions happen not upon every little mismanagement in public affairs. Great mistakes in the ruling part, many wrong and inconvenient laws, and all the slips of human frailty, will be born by the people without mutiny or murmur.',
        source: LOCKE + ', §225',
        verify: true,
      },
    ],
    argument:
      'Locke answers “who judges?” with “the people”. The essay presses on what that answer leaves open. Having the authority to judge a breach does not guarantee being able to recognise one.',
    mechanic:
      'The Last Word sets the citizen’s remedy: petition, elections, recall, or review. In the citizen phase you find out whether the right you were given comes with the evidence and institutions you need to use it well.',
    distinction:
      'Locke places the people’s judgment primarily in the community. He allows individual appeal to heaven only where there is no judge on earth (§§168, 241–242). The game models individual action within collective institutions, and it treats unlawful resistance as possible but neither automatically right nor automatically wrong.',
  },
  {
    id: 'hobbes-protection',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapter XXI',
    quotes: [
      {
        text: 'The Obligation of Subjects to the Soveraign, is understood to last as long, and no longer, than the power lasteth, by which he is able to protect them.',
        source: LEV + ', ch. XXI',
        verify: true,
      },
    ],
    argument:
      'Even for Hobbes, obligation is tied to protection. If the Edict really protects the city, the Hobbesian case for obeying it is strong. If it does not, the question changes.',
    mechanic:
      'In the citizen phase, “Speak for the Edict” is a real option. In some civilizations it is the best-supported judgment the evidence allows. A strong lawful challenge to a justified Edict carries its own costs.',
    distinction: 'This is not a claim that Hobbes would endorse any particular Edict.',
  },
  {
    id: 'synthesis',
    thinker: 'Synthesis',
    work: 'Who Judges the Judge? (Yossi Pinchasi)',
    ref: 'The essay’s central argument, as summarised in the design brief',
    quotes: [],
    argument:
      'Political authority helps people overcome the limits and conflicts of human judgment. But human judgment is still needed to recognise, authorise and evaluate that authority, and authority can shape the beliefs through which it is judged. Plato raises the formation of judgment, Machiavelli its conditions of perception, Hobbes its delegation, Locke its evaluation. Locke’s solution leads back to Plato’s problem: how do we cultivate people able to judge the judge well?',
    mechanic:
      'The founder builds the conditions of judgment. The citizen then has to judge under them. The revelation compares what happened, what was reported, what was believed and what could be found out, and it traces each difference back to the founding choice that produced it.',
    distinction:
      'The game is a thought experiment in the form of a fictional simulation. Its numbers are not measurements, and it never scores legitimacy. The essay itself was not available while the game was built; this summary follows the design brief and should be checked against the essay.',
  },
]

export const COMPANION_INDEX: Record<string, CompanionEntry> = Object.fromEntries(COMPANION.map((e) => [e.id, e]))

/** Source ledger: each mechanic and the entries it rests on. */
export const LEDGER: { mechanic: string; entries: string[]; where: string }[] = [
  { mechanic: 'Separation of actual conditions from public perception', entries: ['mach-appearance', 'plato-myth'], where: 'sim/beliefs.ts (officialSpin, updateBeliefs)' },
  { mechanic: 'Educational frame (civic / critical / mixed) for each citizen group', entries: ['plato-education'], where: 'sim/beliefs.ts (frameFor); citizen comparison tool' },
  { mechanic: 'The founding story and its later use by the Edict', entries: ['plato-myth'], where: 'content/acts.ts (story); sim/citizen.ts (edictText, edictSupport)' },
  { mechanic: 'Qualification vs recognition in choosing rulers', entries: ['plato-moderation'], where: 'content/acts.ts (rule)' },
  { mechanic: 'The people’s and the great’s humours; protection from domination', entries: ['mach-humours'], where: 'content/acts.ts (charter); pilots’ logs availability' },
  { mechanic: 'Managing appearances; flattering official accounts', entries: ['mach-appearance'], where: 'content/acts.ts (granary); sim/beliefs.ts (officialSpin)' },
  { mechanic: 'Access to records as the condition of judging rulers', entries: ['mach-records', 'locke-trust'], where: 'content/acts.ts (records); citizen archive action' },
  { mechanic: 'Coordination dilemma without a common power', entries: ['hobbes-war'], where: 'sim/engine.ts (winterMove)' },
  { mechanic: 'Forms of sovereign authority', entries: ['hobbes-sovereign'], where: 'content/acts.ts (sovereign)' },
  { mechanic: 'Who judges the arbiter', entries: ['hobbes-judge', 'locke-trust'], where: 'content/acts.ts (court); citizen tribunal action' },
  { mechanic: 'Investigating breaches of trust; emergency powers', entries: ['locke-trust'], where: 'content/acts.ts (oversight); citizen watchman & assembly actions' },
  { mechanic: 'Remedies; the people as judge', entries: ['locke-judge'], where: 'content/acts.ts (remedy); sim/citizen.ts (challengeMechanism)' },
  { mechanic: 'Obligation tied to protection; support as a defensible verdict', entries: ['hobbes-protection'], where: 'sim/citizen.ts (finalActions, resolveOutcome)' },
  { mechanic: 'Founder-to-citizen reversal; causal revelation', entries: ['synthesis'], where: 'sim/citizen.ts (traces); ui/Revelation.tsx' },
]
