/**
 * The philosophical companion and source ledger.
 *
 * QUOTATION POLICY. Every quotation is taken verbatim from a public-domain
 * Project Gutenberg text kept in sources/ (see sources/README.md), and
 * tests/quotes.test.ts fails if any quotation does not occur in that file.
 * An ellipsis (…) marks an omission. Spelling, capitals and punctuation follow
 * the Gutenberg file, including the 1651 spelling of Leviathan.
 *
 * Two different checks, kept apart:
 *  - `checked: 'gutenberg'` means the wording was verified against the
 *    Gutenberg edition named in EDITIONS.
 *  - `verify: true` means the quotation has NOT been checked against the
 *    course's assigned editions, which were not supplied. Translations and
 *    editions differ, so a reviewer should still confirm each line against
 *    the assigned text before citing it.
 *
 * Stephanus numbers for the Republic are standard references supplied by us;
 * the Gutenberg file does not print them. Machiavelli and Hobbes chapters and
 * Locke's section numbers are printed in the Gutenberg files.
 * No fictional dialogue is attributed to any historical author.
 */

export interface Quote {
  text: string
  source: string // edition, then the reference
  /** true = not yet checked against the course edition */
  verify: boolean
  /** set when the wording has been verified verbatim against the Gutenberg text (tests/quotes.test.ts) */
  checked?: 'gutenberg'
}

export type Stage = 'formation' | 'perception' | 'authorization' | 'evaluation' | 'all'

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
  /** which step of the essay's argument this entry serves */
  stage?: Stage
  /** close analysis of the specific language of the quoted passages */
  closeReading?: string
  /** competing interpretations, stated as positions */
  competing?: string[]
  /** the strongest objection to the game's interpretation */
  objection?: string
  /** how the entry connects to formation → perception → authorization → evaluation */
  synthesis?: string
}

export interface Edition {
  /** prefix used in Quote.source */
  name: string
  label: string
  ebook: number
  file: string
  note: string
}

export const EDITIONS: Edition[] = [
  {
    name: 'Plato, Republic, tr. B. Jowett',
    label: 'Plato, The Republic, translated by Benjamin Jowett',
    ebook: 1497,
    file: 'sources/plato-republic-jowett.txt',
    note: 'The Gutenberg file prints no Stephanus numbers; the numbers given here are standard references supplied by the editors of this game.',
  },
  {
    name: 'Machiavelli, The Prince, tr. W. K. Marriott',
    label: 'Machiavelli, The Prince, translated by W. K. Marriott',
    ebook: 1232,
    file: 'sources/machiavelli-prince-marriott.txt',
    note: 'Chapter numbers as printed in the Gutenberg file.',
  },
  {
    name: 'Hobbes, Leviathan, 1651 text',
    label: 'Hobbes, Leviathan (1651 text in original spelling)',
    ebook: 3207,
    file: 'sources/hobbes-leviathan.txt',
    note: 'The transcriber prepared it from the Pelican Classics edition, itself prepared from the first edition. Chapter numbers as printed.',
  },
  {
    name: 'Locke, Second Treatise of Government',
    label: 'Locke, Second Treatise of Government',
    ebook: 7370,
    file: 'sources/locke-second-treatise.txt',
    note: 'The transcriber describes it as the 1690 text; its reproduced title page is that of an eighteenth-century Millar reprint. Section (“Sect.”) numbers as printed.',
  },
]

export function editionOf(q: Quote): Edition | undefined {
  return EDITIONS.find((e) => q.source.startsWith(e.name))
}

/** One-line statement of what has, and has not, been checked for this quotation. */
export function verificationNote(q: Quote): string {
  const ed = editionOf(q)
  if (q.checked === 'gutenberg' && ed)
    return `Verified verbatim against the Project Gutenberg text of ${ed.label} (eBook #${ed.ebook})${q.verify ? '; not checked against the course edition' : ''}.`
  return 'Not verified against any edition.'
}

const JOWETT = 'Plato, Republic, tr. B. Jowett (Project Gutenberg #1497)'
const MARRIOTT = 'Machiavelli, The Prince, tr. W. K. Marriott (Project Gutenberg #1232)'
const LEV = 'Hobbes, Leviathan, 1651 text, original spelling (Project Gutenberg #3207)'
const LOCKE = 'Locke, Second Treatise of Government (Project Gutenberg #7370)'

const G = { verify: true, checked: 'gutenberg' } as const

export const COMPANION: CompanionEntry[] = [
  {
    id: 'plato-moderation',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Book IV, 430d–432b',
    stage: 'formation',
    quotes: [
      {
        text: 'And if there be any State in which rulers and subjects will be agreed as to the question who are to rule, that again will be our State?',
        source: JOWETT + ', 431d–e',
        ...G,
      },
      {
        text: '…temperance is unlike courage and wisdom, each of which resides in a part only, the one making the State wise and the other valiant; not so temperance, which extends to the whole, and runs through all the notes of the scale…',
        source: JOWETT + ', 431e–432a',
        ...G,
      },
      {
        text: 'Most truly then may we deem temperance to be the agreement of the naturally superior and inferior, as to the right to rule of either, both in states and individuals.',
        source: JOWETT + ', 432a',
        ...G,
      },
    ],
    argument:
      'For Plato, moderation is agreement between the parts of the city about which part should rule. Ruling well needs knowledge. Recognising who should rule is a different task, and it does not need the same knowledge. The city is moderate when those who do not rule accept rule by those fit to do it.',
    mechanic:
      'The first decision asks you who should rule. The trade-off it models is between qualification and recognition. Examined Guardians raise the state’s real capacity but lower participation and the workers’ trust. An Assembly raises participation at the cost of stability. The ledger keeps “what the state can do” separate from “what citizens believe about it”.',
    distinction:
      'Plato’s answer depends on a substantive account of knowledge and virtue that the game doesn’t model. The game takes only the structural point: being fit to govern and being recognised as fit are different things. It doesn’t claim Plato would endorse any of the four options as offered.',
    closeReading:
      'Jowett’s “temperance” renders sōphrosunē, usually translated “moderation”. Wisdom “resides in a part only”, in the rulers, but temperance “extends to the whole”: the ruled have a virtue of their own, and it consists in agreement, not in knowledge. The definition at 432a is carefully double: it is “agreement … as to the right to rule”, but agreement of the “naturally superior and inferior”. Agreement alone is not enough. It has to track a natural order that most of those agreeing cannot themselves examine.',
    competing: [
      'Some readers find a consent-like element here: Plato makes the city’s goodness depend in part on the willing agreement of the ruled, which separates it from mere rule by force.',
      'Others answer that the agreement matters only because it is correct, and that Book III shows how it is produced, by education and the myth of the metals. On this view 431d–e describes engineered conformity, not consent. Karl Popper’s The Open Society and Its Enemies (1945) is the best-known version of this critique.',
      'A third position asks whether the moderation of the producing class is a real virtue held through true opinion, or only obedience. Interpreters differ on how much of virtue Plato allows to those without philosophical knowledge.',
    ],
    objection:
      'The game treats qualification and recognition as two goods to trade against each other. For Plato, in a well-formed city they are not separate goods: correct recognition is the result of correct formation. The trade-off only appears in a city where formation has not yet done its work. A Platonist could say the game has assumed the very failure the Republic sets out to prevent.',
    synthesis:
      'Formation. Moderation is the essay’s first case of judging authority. The stability of the city rests on whether the ruled correctly recognise who should rule, and that recognition is something people have to be brought to. Every later stage of the argument returns to the same question: what makes the people’s agreement about authority reliable?',
  },
  {
    id: 'plato-education',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Book IV, 441e–442d (with Book III on music and gymnastic, 401e–402a)',
    stage: 'formation',
    quotes: [
      {
        text: 'And ought not the rational principle, which is wise, and has the care of the whole soul, to rule, and the passionate or spirited principle to be the subject and ally?',
        source: JOWETT + ', 441e',
        ...G,
      },
      {
        text: '…the united influence of music and gymnastic will bring them into accord, nerving and sustaining the reason with noble words and lessons, and moderating and soothing and civilizing the wildness of passion by harmony and rhythm?',
        source: JOWETT + ', 441e–442a',
        ...G,
      },
      {
        text: 'And would you not say that he is temperate who has these same elements in friendly harmony, in whom the one ruling principle of reason, and the two subject ones of spirit and desire are equally agreed that reason ought to rule, and do not rebel?',
        source: JOWETT + ', 442c–d',
        ...G,
      },
      {
        text: '…even before he is able to know the reason why; and when reason comes he will recognise and salute the friend with whom his education has made him long familiar.',
        source: JOWETT + ', 402a',
        ...G,
      },
    ],
    argument:
      'In the Republic, education shapes what citizens find natural, including their sense of who ought to rule. Agreement in the city and agreement in the soul are produced partly by formation, not only by argument.',
    mechanic:
      'The Academy decision sets the frame through which every group in the simulation reads authority: civic, critical, or mixed. In the citizen phase that frame is still at work. It decides whether you have a method for weighing opposed accounts, and how your neighbours interpret the Edict.',
    distinction:
      'Plato does not offer a choice between “civic” and “open” schooling, and the three curricula are our invention. The essay’s point, which the game turns into a mechanic, is that the institutions that form judgment also shape how authority will later be judged.',
    closeReading:
      'The verbs are the point. Music and gymnastic “bring them into accord”: the soul’s agreement is produced, not negotiated. Education works in two directions, “nerving and sustaining” reason and “moderating and soothing and civilizing” passion. At 442c–d the temperate soul is one whose parts “are equally agreed that reason ought to rule, and do not rebel”, which is the same structure as civic moderation at 432a. Book III adds the timing. The habit comes “before he is able to know the reason why”, and reason later is “recognised” as a friend. Recognition is prepared in advance.',
    competing: [
      'One reading takes the city–soul analogy as chiefly ethical: the city is a large-letter picture of the just soul (368d–369a), and the political arrangements are illustrations, not a programme.',
      'Another takes the educational programme as a serious political proposal, and asks what it implies for the freedom of those educated.',
      'On 401e–402a, some see pre-rational habituation as indoctrination. Others see it as the condition of later rational assent: one cannot recognise good reasons without first having been formed to care about them.',
    ],
    objection:
      'The game’s Academy offers a choice of epistemic style (catechism, open inquiry, disputation) to the whole citizenry. Plato’s education is differentiated by class and aims at knowledge of the good, not at a “method for weighing accounts”. Plato would also deny that open questioning is a safer basis for judging rulers: Book VIII describes where unformed questioning leads. The game partly answers this, since open schooling produces citizens who “only learn to doubt” as well as citizens who judge well. But the question it poses is closer to a modern liberal one than to Plato’s.',
    synthesis:
      'Formation. This is where the essay’s argument begins and, through Locke, where it ends. The frame a citizen learns decides what they notice (perception), what they are willing to hand over (authorization), and whether they can tell a breach of trust from a hard decision (evaluation).',
  },
  {
    id: 'plato-myth',
    thinker: 'Plato',
    work: 'Republic',
    ref: 'Book III, 414b–415d (the myth of the metals)',
    stage: 'formation',
    quotes: [
      {
        text: 'How then may we devise one of those needful falsehoods of which we lately spoke—just one royal lie which may deceive the rulers, if that be possible, and at any rate the rest of the city?',
        source: JOWETT + ', 414b–c',
        ...G,
      },
      {
        text: 'Citizens, we shall say to them in our tale, you are brothers, yet God has framed you differently.',
        source: JOWETT + ', 415a',
        ...G,
      },
      {
        text: '…for if the son of a golden or silver parent has an admixture of brass and iron, then nature orders a transposition of ranks, and the eye of the ruler must not be pitiful towards the child because he has to descend in the scale and become a husbandman or artisan…',
        source: JOWETT + ', 415b–c',
        ...G,
      },
      {
        text: 'Not in the present generation, he replied; there is no way of accomplishing this; but their sons may be made to believe in the tale, and their sons’ sons, and posterity after them.',
        source: JOWETT + ', 415c–d',
        ...G,
      },
    ],
    argument:
      'The myth gives the city a shared origin and gives each class its place. Plato expects the founders themselves not to believe it, but later generations might. The difficulty the essay draws out is that the myth can produce sincere agreement with an arrangement without showing that the arrangement deserves it.',
    mechanic:
      'The Tale of the Flood-Stones is an original analogue. Teaching it as sacred raises cohesion and the workers’ belief in government, and lowers inquiry. Three acts later, the Edict uses the Tale’s language and the Tale measurably raises public support for it. As in 415c–d, the generation that believes is not the generation that chose.',
    distinction:
      'The game doesn’t treat the Tale as plain propaganda: it gives each station real honour, and it can hold a frightened people together. Plato’s myth serves a city he believes is substantively just. It also contains a clause the Tale lacks: children are to be moved between classes according to the metal in their souls, whatever their parents’ metal (415b–c). The Flood-Stones, assigned by inherited landholding, are closer to the hereditary corruption of that myth than to the myth itself. That difference is part of what a citizen would need to be able to see.',
    closeReading:
      'Jowett’s “royal lie” is more often rendered “noble lie”; the Greek gennaion means well-born or noble. Two phrases matter most. The lie “may deceive the rulers, if that be possible”: the aim is that even the founders’ successors believe, so the myth is meant to stop being experienced as a device. And “you are brothers, yet God has framed you differently” puts fraternity and hierarchy in a single sentence. The mobility clause (“nature orders a transposition of ranks”) shows that the myth is meant to track merit, not birth. The last quotation is about time: belief is expected only in “their sons … and posterity after them”.',
    competing: [
      'The critical reading, Popper’s among others, treats the myth as rulers’ propaganda and evidence of an authoritarian politics.',
      'A defending reading links it to Book II’s distinction between the “true lie” in the soul and falsehood in words (382a–d). On this view the myth is false about origins but true about what matters, namely that each person’s nature suits them to a kind of work, and that all are kin.',
      'A third reading treats the myth as Plato’s admission that every political foundation rests on a story that cannot be fully demonstrated. The question then becomes which story, and how it is held. This is closest to the game’s option of teaching the Tale “as a founding story”.',
    ],
    objection:
      'The game says the myth “can produce sincere agreement without showing that the arrangement deserves it”. Plato could reply that this begs the question. The myth is false about origins, not about justice: the arrangement it supports is, by the Republic’s argument, actually just, and the mobility clause guards against the hereditary abuse the Flood-Stones represent. On that reply, the Flood-Stones show a corrupted myth, not the myth itself.',
    synthesis:
      'Formation at its most radical. Here authority shapes the beliefs by which it will be judged. In the game the Tale is still at work three generations later, when the Edict borrows its language (“let the clay be steady”). This is the essay’s core worry in its earliest form.',
  },
  {
    id: 'mach-humours',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter IX',
    stage: 'perception',
    quotes: [
      {
        text: '…the people do not wish to be ruled nor oppressed by the nobles, and the nobles wish to rule and oppress the people…',
        source: MARRIOTT + ', ch. IX',
        ...G,
      },
      {
        text: '…their object is more righteous than that of the nobles, the latter wishing to oppress, while the former only desire not to be oppressed.',
        source: MARRIOTT + ', ch. IX',
        ...G,
      },
      {
        text: '…it is necessary for a prince to have the people friendly, otherwise he has no security in adversity.',
        source: MARRIOTT + ', ch. IX',
        ...G,
      },
    ],
    argument:
      'Machiavelli takes the people’s interests seriously because a ruler cannot safely ignore them. Popular support rests partly on whether the ruler actually protects people from domination.',
    mechanic:
      'The Harbour Charter sets the Houses (growth, dependence) against the ferrymen (protection from domination). The choice shapes equity, the trust of each group, and, generations later, whether the pilots’ logs are in hands willing to show them to a citizen.',
    distinction:
      'The game doesn’t reduce Machiavelli to cynicism. This decision is about real interests and real protection. Appearance comes next.',
    closeReading:
      'The two humours are not symmetrical. The nobles’ desire is positive: “to rule and oppress”. The people’s is negative: they “do not wish to be ruled nor oppressed”. Machiavelli then uses a moral word, “more righteous” (Marriott’s rendering of onesto), in a book famous for setting morality aside. But the conclusion he draws is prudential: the people’s friendship gives “security in adversity”. The moral judgment and the prudential advice point the same way, and the chapter does not say which one is doing the work.',
    competing: [
      'A republican reading, going back to Rousseau’s remark (Social Contract III.6) that The Prince is “the book of republicans”, connects chapter IX to the Discourses’ view that the people are the better guardians of liberty.',
      'A realist reading treats popular favour simply as the more reliable foundation of power. On this reading “more righteous” is not a moral commitment.',
      'A third reading stresses how unstable the “civil principality” is: a prince raised by either humour has to manage both of them.',
    ],
    objection:
      'The game frames the charter morally, in terms of equity and domination. In The Prince, protection of the people is instrumental to the prince’s security. The game’s ethical colouring is closer to the Discourses than to The Prince, and a strict reader of The Prince would say the charter should be judged only by what it does for the stability of rule.',
    synthesis:
      'Perception, and its material basis. What the people see of their ruler depends partly on whether they are actually protected. In the game, the charter also decides who holds independent evidence: the pilots’ logs belong to House Keel or to the guild. Interests shape access, and access shapes judgment.',
  },
  {
    id: 'mach-appearance',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter XVIII (with XVII and XIX)',
    stage: 'perception',
    quotes: [
      {
        text: '…it is unnecessary for a prince to have all the good qualities I have enumerated, but it is very necessary to appear to have them.',
        source: MARRIOTT + ', ch. XVIII',
        ...G,
      },
      {
        text: '…men judge generally more by the eye than by the hand, because it belongs to everybody to see you, to few to come in touch with you. Every one sees what you appear to be, few really know what you are…',
        source: MARRIOTT + ', ch. XVIII',
        ...G,
      },
      {
        text: '…it is much safer to be feared than loved, when, of the two, either must be dispensed with.',
        source: MARRIOTT + ', ch. XVII',
        ...G,
      },
      {
        text: '…the prince must consider, as has been in part said before, how to avoid those things which will make him hated or contemptible…',
        source: MARRIOTT + ', ch. XIX',
        ...G,
      },
    ],
    argument:
      'Seeing a ruler is not knowing one. The limit on popular judgment is not only what people can understand but what they have the chance to know. A ruler can win support by actually serving the people, by managing how things look, or by both.',
    mechanic:
      'The Lean Years is where the two layers of the simulation first come apart. Reassuring the public raises perceived security while actual prosperity falls and corruption rises. Telling the truth costs trust now. The founder’s ledger shows both columns. The citizen, later, sees only one.',
    distinction:
      'Machiavelli doesn’t say a ruler should always deceive, and the game doesn’t punish reassurance automatically. Reassurance prevents a panic that hurts the poorest. Its cost is a precedent: official accounts are flattering for the rest of the game.',
    closeReading:
      '“The eye” and “the hand” are two ways of knowing: seeing from a distance and touching up close. The reason given is structural, not psychological: “it belongs to everybody to see you, to few to come in touch with you.” The many are not stupid. They are badly placed. “Very necessary to appear” makes appearance a requirement of rule, not a vice. Chapters XVII and XIX supply the emotions appearance has to manage: fear is safer than love, and the two dangers to avoid are hatred and contempt.',
    competing: [
      'The moralist reading, of which Leo Strauss’s Thoughts on Machiavelli (1958) is the classic statement, sees Machiavelli as a teacher of evil who knowingly detaches rule from virtue.',
      'The technical or realist reading treats chapter XVIII as a value-neutral account of how political reputation works.',
      'The exposure reading holds that by publishing the techniques of appearance Machiavelli arms the many against them. On this view chapter XVIII is itself a gift to “the eye”.',
    ],
    objection:
      'The game makes reassurance costly by raising official “spin” for the rest of the simulation. Machiavelli might deny that this follows: “the vulgar are always taken by what a thing seems to be and by what comes of it” (ch. XVIII), so a reassurance followed by a good result does no lasting damage. The game builds in a lasting reputational cost that the text does not clearly support.',
    synthesis:
      'Perception. Even well-formed judgment is limited by what it can see. The essay’s second step is that the problem of judging authority is partly a problem of access, and that access is unequal by the nature of rule.',
  },
  {
    id: 'mach-records',
    thinker: 'Machiavelli',
    work: 'The Prince',
    ref: 'Chapter XVIII (the eye and the hand), read with the essay’s synthesis',
    stage: 'perception',
    quotes: [
      {
        text: '…few really know what you are, and those few dare not oppose themselves to the opinion of the many, who have the majesty of the state to defend them; and in the actions of all men, and especially of princes, which it is not prudent to challenge, one judges by the result.',
        source: MARRIOTT + ', ch. XVIII',
        ...G,
      },
    ],
    argument:
      'If few can “touch” the ruler, the institutions that decide who gets to touch matter a great deal. The essay argues that this is where Machiavelli’s problem of perception becomes an institutional question.',
    mechanic:
      'The House of Records decides what the citizen can find out generations later: an open archive, a petition to the government’s own clerks, a sealed door, or a crowd of unverifiable broadsheets. None of these is free of cost.',
    distinction:
      'Machiavelli does not discuss archives. This decision is the game’s own extension of his eye-and-hand distinction, prompted by the essay.',
    closeReading:
      'The few who know are not silenced by ignorance. They “dare not oppose themselves to the opinion of the many”, because that opinion has “the majesty of the state” behind it. Knowledge without standing does nothing. The last clause matters most for the game. Marriott’s “which it is not prudent to challenge” renders an Italian phrase usually understood as “where there is no court to appeal to”. Where no tribunal exists, people judge “by the result”. Machiavelli is pointing at an institutional absence, and that is exactly what the Records and Court decisions fill or leave empty.',
    competing: [
      'An individual-psychology reading: the many judge by results because of how people are, whatever institutions exist.',
      'An institutional reading: judgment by results is the default only where there is no forum in which the hand can be applied. Courts, records and inquiries change what the many can know.',
    ],
    objection:
      'The game’s Records decision is an extension, not an interpretation. Machiavelli’s prince would have every reason to prefer sealed records, and nothing in The Prince recommends making rulers more visible. The game uses Machiavelli’s diagnosis for a remedy he does not offer.',
    synthesis:
      'Perception becomes institutional. This entry is the hinge between Machiavelli and Locke. If “the people shall be judge”, then whoever designs the archive, the court and the inquiry has already shaped the judgment.',
  },
  {
    id: 'hobbes-war',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XIII–XIV',
    stage: 'authorization',
    quotes: [
      {
        text: 'Hereby it is manifest, that during the time men live without a common Power to keep them all in awe, they are in that condition which is called Warre; and such a warre, as is of every man, against every man.',
        source: LEV + ', ch. XIII',
        ...G,
      },
      {
        text: '…continuall feare, and danger of violent death; And the life of man, solitary, poore, nasty, brutish, and short.',
        source: LEV + ', ch. XIII',
        ...G,
      },
      {
        text: 'Where there is no common Power, there is no Law: where no Law, no Injustice.',
        source: LEV + ', ch. XIII',
        ...G,
      },
      {
        text: 'That every man, ought to endeavour Peace, as farre as he has hope of obtaining it; and when he cannot obtain it, that he may seek, and use, all helps, and advantages of Warre.',
        source: LEV + ', ch. XIV',
        ...G,
      },
    ],
    argument:
      'For Hobbes the problem is not simply that people reason badly. Judgments that are reasonable one by one (keep your grain, arm your own watch) add up to a ruinous result when there is no common power.',
    mechanic:
      'The Long Winter is a three-month coordination dilemma. Keeping your grain pays better whatever the other districts do, yet three districts that all share do better than three that all keep. The other districts reason as you do. You feel the case for a common power before you are asked to create one.',
    distinction:
      'Hobbes develops the state of nature chiefly among individuals, though he applies the same logic to sovereigns “in the posture of Gladiators” (ch. XIII) and to families (ch. XVII). The game uses districts, and the payoffs are illustrative, not derived from the text.',
    closeReading:
      'The decisive phrase is “without a common Power to keep them all in awe”. War is defined by an absence, not by bad character. Elsewhere in chapter XIII war consists “not in actuall fighting; but in the known disposition thereto”, so the winter’s months of mutual keeping are war in Hobbes’s sense even when no raid succeeds. The first law of nature in chapter XIV is conditional: seek peace “as farre as he has hope of obtaining it”. Whether to share depends on what one expects the others to do, which is the structure the winter dilemma uses.',
    competing: [
      'Game-theoretic interpreters (David Gauthier’s The Logic of Leviathan, 1969; Gregory Kavka’s Hobbesian Moral and Political Theory, 1986) model the state of nature as a prisoner’s dilemma, as the game does.',
      'Others argue that the conditional first law (“as farre as he has hope”) describes an assurance problem rather than a strict dilemma. On this view people would cooperate if they could trust others to, so the deficit is information and trust, not rationality.',
      'Still others stress the passions: competition, diffidence and glory (ch. XIII). The war is driven by fear and pride as much as by calculation.',
    ],
    objection:
      'The game’s other districts play a repeated game and retaliate after being “betrayed”. In repeated games cooperation can emerge without any sovereign, which weakens the Hobbesian conclusion the winter is meant to motivate. Three rounds are too few for this to show, but a critic could say the mechanic is tuned to produce Hobbes’s result rather than test it.',
    synthesis:
      'Authorization, motivated. Before the player is asked to hand judgment to a common power, they experience why private judgment, however reasonable, fails to coordinate. The essay’s third step depends on taking that failure seriously.',
  },
  {
    id: 'hobbes-sovereign',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XVII–XVIII (and XXIX on divided power)',
    stage: 'authorization',
    quotes: [
      {
        text: 'And Covenants, without the Sword, are but Words, and of no strength to secure a man at all.',
        source: LEV + ', ch. XVII',
        ...G,
      },
      {
        text: '…to conferre all their power and strength upon one Man, or upon one Assembly of men, that may reduce all their Wills, by plurality of voices, unto one Will…',
        source: LEV + ', ch. XVII',
        ...G,
      },
      {
        text: 'I Authorise and give up my Right of Governing my selfe, to this Man, or to this Assembly of men, on this condition, that thou give up thy Right to him, and Authorise all his Actions in like manner.',
        source: LEV + ', ch. XVII',
        ...G,
      },
      {
        text: '…what is it to divide the Power of a Common-wealth, but to Dissolve it; for Powers divided mutually destroy each other.',
        source: LEV + ', ch. XXIX',
        ...G,
      },
    ],
    argument:
      'People can disagree about what to do and still agree about who decides. Authorising a common power lets disagreements end in binding decisions. Hobbes allows that the sovereign may be “one Man” or “an Assembly”. What matters is that its decisions bind.',
    mechanic:
      'A Lord Protector, a High Council and a League each settle the winter’s dilemma in a different way. The Protector does it most effectively and concentrates power the most. The League preserves local self-government and lets some of the old dilemma back in. All three are defensible.',
    distinction:
      'A Hobbesian sovereign is not the same as a tyrant, and binding authority is not a claim of moral infallibility. The game gives centralised authority real successes: fewer raids, greater capacity, longer peace. The Protector and the High Council are both sovereigns in Hobbes’s sense (“one Man, or … an Assembly”). The League is not: Hobbes counts divided sovereign power among the things that weaken a commonwealth (ch. XXIX), and the game includes it as the alternative he rejects.',
    closeReading:
      '“Words” and “Sword” are nearly the same word, and the joke carries the argument: a promise needs a power behind it. “Reduce all their Wills, by plurality of voices, unto one Will” shows that Hobbes has no objection to majority voting inside a sovereign assembly. What he requires is that the result be one will. The covenant formula is reciprocal (“on this condition, that thou give up thy Right”), and its key verb is “Authorise”. Subjects become authors of what the sovereign does, which is why chapter XVIII can say that a subject who complains of the sovereign complains of himself.',
    competing: [
      'The absolutist reading: authorization is a near-total transfer, and the sovereign’s power is unlimited in anything bearing on peace.',
      'The protective reading: the sovereign is justified only by protection, and subjects keep “true liberties” (ch. XXI), so the grant is conditional from the start.',
      'A reading focused on authorization asks whether subjects who are “authors” of the sovereign’s acts keep some standing to judge their agent, which would move Hobbes closer to Locke than he intends.',
    ],
    objection:
      'The game gives the League real benefits (participation, local self-government) where Hobbes predicts dissolution. It also gives the Protector the later abuses of the Night Lists, which reads concentrated power through a Lockean lens. A Hobbesian could say the act is staged so that his preferred answer carries costs he would deny are inevitable.',
    synthesis:
      'Authorization. Judgment is delegated so that disagreement can end. The essay’s question appears at once: having authorised the judge, can the authors still judge the judge, and by what right?',
  },
  {
    id: 'hobbes-judge',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapters XVIII (judicature), XXI (suits against the sovereign), XXIX (a judge above the sovereign); compare Locke §§13, 91',
    stage: 'authorization',
    quotes: [
      {
        text: '…the Right of Judicature; that is to say, of hearing and deciding all Controversies, which may arise concerning Law, either Civill, or naturall, or concerning Fact.',
        source: LEV + ', ch. XVIII',
        ...G,
      },
      {
        text: '…he that complaineth of injury from his Soveraigne, complaineth of that whereof he himselfe is Author…',
        source: LEV + ', ch. XVIII',
        ...G,
      },
      {
        text: 'If a Subject have a controversie with his Soveraigne, of Debt, or of right of possession of lands or goods, or concerning any service required at his hands, or concerning any penalty corporall, or pecuniary, grounded on a precedent Law; He hath the same Liberty to sue for his right, as if it were against a Subject; and before such Judges, as are appointed by the Soveraign.',
        source: LEV + ', ch. XXI',
        ...G,
      },
      {
        text: '…because it setteth the Lawes above the Soveraign, setteth also a Judge above him, and a Power to punish him; which is to make a new Soveraign; and again for the same reason a third, to punish the second; and so continually without end, to the Confusion, and Dissolution of the Common-wealth.',
        source: LEV + ', ch. XXIX',
        ...G,
      },
    ],
    paraphrase:
      'Summary. Ch. XVIII: the right of judicature belongs to the sovereign. Ch. XXI: a subject may sue the sovereign, before judges the sovereign appoints, where the sovereign claims by a prior law; where it acts “by pretence of his Power” there is no action at law. Ch. XXIX: to set a judge above the sovereign is to set up a new sovereign, and so on without end.',
    argument:
      'Hobbes does not deny subjects a hearing against the sovereign. In ch. XXI they may sue before judges the sovereign itself appoints. What he denies is a judge *above* the sovereign. Ch. XXIX argues that such a judge would only be a new sovereign, and the question of who judges it would begin a regress back toward the original condition.',
    mechanic:
      'The common power stands accused of wronging the Highlands. You decide whether its own word is final, whether a court it appoints hears the case, or whether an independent Tribunal can rule against it. This decides, generations later, whether a citizen has anywhere to take a petition.',
    distinction:
      'The option closest to Hobbes is the Court of the Sovereign: a real hearing, with the final word kept in one place. “The Sovereign’s Word is Final” is stricter than Hobbes, because it offers no hearing at all. The Independent Tribunal is the second judge that ch. XXIX warns against. The game does not imply that independent courts escape the regress.',
    closeReading:
      'Judicature covers controversies “concerning Fact” as well as law. The sovereign decides what happened, not only what the rules are, and that is the question the Edict raises. In chapter XXI the right to sue is tied to claims “grounded on a precedent Law”. Where the sovereign acts “by pretence of his Power” there is no suit, which is exactly how the Court of the Sovereign treats a certificate of necessity in the citizen phase. The regress in chapter XXIX is stated with unusual rhetorical force: “a third, to punish the second; and so continually without end”.',
    competing: [
      'Many readers take the regress argument as decisive: any final arbiter is sovereign in Hobbes’s sense, so constitutional checks only move sovereignty somewhere else.',
      'Critics reply that the regress stops at a structure, not a person. Mutually checking institutions with no single final judge, held together by convention, can be stable, which is the later constitutionalist answer.',
      'A third reading points out that the regress also applies to Hobbes’s own sovereign: someone has to recognise who the sovereign is, and chapter XVIII admits that “the Actions of men proceed from their Opinions”. On this view sovereignty finally rests on subjects’ judgment, which is the essay’s point.',
    ],
    objection:
      'In the game the Independent Tribunal mostly works: the sovereign complies, after a week of uncertainty. A Hobbesian could say this begs the question, since a game can simply stipulate compliance. In fact the second judge is stable only when the first chooses to obey it, and the game shows that uncertainty without settling it.',
    synthesis:
      'The limit of authorization. The essay’s title question first takes institutional form here. Hobbes’s answer is coherent: no judge above the judge. Locke’s reply, that a judge in its own case recreates the state of nature (§§13, 91), sets up the final stage.',
  },
  {
    id: 'locke-consent',
    thinker: 'Locke',
    work: 'Second Treatise of Government',
    ref: '§§95–99 (consent and the majority)',
    stage: 'authorization',
    quotes: [
      {
        text: 'MEN being, as has been said, by nature, all free, equal, and independent, no one can be put out of this estate, and subjected to the political power of another, without his own consent.',
        source: LOCKE + ', §95',
        ...G,
      },
      {
        text: '…it is necessary the body should move that way whither the greater force carries it, which is the consent of the majority…',
        source: LOCKE + ', §96',
        ...G,
      },
      {
        text: '…puts himself under an obligation, to every one of that society, to submit to the determination of the majority, and to be concluded by it…',
        source: LOCKE + ', §97',
        ...G,
      },
      {
        text: '…unless they expresly agreed in any number greater than the majority.',
        source: LOCKE + ', §99',
        ...G,
      },
    ],
    argument:
      'For Locke political society begins in each person’s consent. Once a community exists it must act as one body, and it can only do so by the will of the majority. Each member is bound by majority decisions, unless the founders expressly agreed to require a larger number.',
    mechanic:
      'Several mechanics rest on majority rule: the Assembly of All (“laws pass by majority”), the High Council (“majority decisions bind all”), the recall remedy (a two-thirds vote, the kind of larger number §99 permits), and the Assembly debate in the citizen phase, where a motion to release the dispatches passes or fails with public support.',
    distinction:
      'Locke grounds majority rule in the need for a body to move one way, not in any claim that majorities judge well. The game’s Assembly motion turns on public support, which is shaped by education, spin and the Tale. In the game the majority’s decision can be wrong, and Locke never says otherwise.',
    closeReading:
      'The justification for majority rule is close to physics: the body must “move that way whither the greater force carries it”. The majority binds because it is the greater force, not because it is wiser. “To be concluded by it” means to be bound and finished by its decision. §99 builds in a design choice: founders may expressly require “any number greater than the majority”. The two-thirds recall is that kind of founding choice.',
    competing: [
      'One reading holds that real consent happens once, at the founding, and that majority rule afterwards is what that consent amounts to.',
      'Critics point to tacit consent (§119) and argue that for most people under an existing government Locke’s consent is thin. On this view §§95–99 describe an ideal origin more than a living practice.',
      'The “greater force” language can be read descriptively (majorities in fact prevail) or normatively (it is right that they prevail). The difference matters for whether a majority’s judgment of a breach has any special authority.',
    ],
    objection:
      'The game treats assembly votes partly as judgments of evidence, for example a motion demanding the dispatches. Locke’s majority is a decision procedure for a body that has to act, not a tribunal of fact. Making the majority an epistemic judge moves the argument toward a claim Locke does not make. That claim is the essay’s worry, so the move may be deliberate, but it should be named.',
    synthesis:
      'Authorization by consent, which prepares evaluation. When Locke says “the people shall be judge” (§240), the people who judge are the body constituted in §§95–99, and that body acts by majority. So Locke’s answer is a majority’s answer, and a majority judges with whatever formation and evidence it has. This is why the essay’s conclusion returns to Plato.',
  },
  {
    id: 'locke-trust',
    thinker: 'Locke',
    work: 'Second Treatise of Government',
    ref: '§13; §§87–94; §149; §222',
    stage: 'evaluation',
    quotes: [
      {
        text: '…civil government is the proper remedy for the inconveniencies of the state of nature, which must certainly be great, where men may be judges in their own case…',
        source: LOCKE + ', §13',
        ...G,
      },
      {
        text: '…where one man, commanding a multitude, has the liberty to be judge in his own case, and may do to all his subjects whatever he pleases…',
        source: LOCKE + ', §13',
        ...G,
      },
      {
        text: '…there is no judge to be found, no appeal lies open to any one, who may fairly, and indifferently, and with authority decide…',
        source: LOCKE + ', §91',
        ...G,
      },
      {
        text: 'This is to think, that men are so foolish, that they take care to avoid what mischiefs may be done them by pole-cats, or foxes; but are content, nay, think it safety, to be devoured by lions.',
        source: LOCKE + ', §93',
        ...G,
      },
      {
        text: '…the legislative being only a fiduciary power to act for certain ends, there remains still in the people a supreme power to remove or alter the legislative, when they find the legislative act contrary to the trust reposed in them…',
        source: LOCKE + ', §149',
        ...G,
      },
      {
        text: '…whenever the legislators endeavour to take away, and destroy the property of the people, or to reduce them to slavery under arbitrary power, they put themselves into a state of war with the people, who are thereupon absolved from any farther obedience…',
        source: LOCKE + ', §222',
        ...G,
      },
    ],
    argument:
      'Setting up government does not remove the human partiality that made government necessary. A ruler who is the final judge of his own conduct recreates the problem political society was meant to solve. Power is held in trust.',
    mechanic:
      'The Night Lists ask who investigates the Watch. The options are: the sovereign itself, judges in closed session, the public, or no one (amnesty). Each produces a different Watch generations later. One sergeant will talk to you and another will not, and the assemblies are either open or suspended.',
    distinction:
      'Locke does not license disobeying every law one disagrees with. He separates ordinary mismanagement from a serious breach of trust. Public exposure in the game has real security costs.',
    closeReading:
      '§13 turns the state of nature’s defect, people being “judges in their own case”, against absolute rule: a ruler “commanding a multitude” with that same liberty is no remedy. §91 names what is missing: someone who can decide “fairly, and indifferently, and with authority”. Impartiality and authority have to come together. The lions of §93 are the image the game turns into the Watch: protection against pole-cats bought at the price of lions. In §149 “fiduciary” and “trust reposed” make government a trustee, which means the beneficiaries keep standing to judge it.',
    competing: [
      'A radical reading takes the trust language as popular sovereignty: the people remain the principal, and government is their revocable agent.',
      'C. B. Macpherson’s The Political Theory of Possessive Individualism (1962) reads Locke’s “property” and trust as protecting chiefly the propertied. That raises the question of who “the people” are in practice.',
      'John Dunn’s The Political Thought of John Locke (1969) argues that trust, duty and the appeal to heaven make sense only within Locke’s theology, which limits how directly they carry over to secular institutions.',
    ],
    objection:
      'The Night Lists concern the conduct of an executive agency under emergency powers, which is closer to Locke’s discussion of prerogative (§§159–168) than to the legislative trust of §149. Locke allows the executive considerable discretion “for the public good” in emergencies. A Lockean might judge Captain Ashby’s lists more leniently than the game’s framing invites.',
    synthesis:
      'Evaluation. The partiality that justified authorization comes back at the level of government. Someone must judge the judge, and Locke’s trust language says who has the standing to do it. Whether they have the evidence is the next question.',
  },
  {
    id: 'locke-judge',
    thinker: 'Locke',
    work: 'Second Treatise of Government',
    ref: '§§240–243; compare §168 and §225',
    stage: 'evaluation',
    quotes: [
      {
        text: 'Here, it is like, the common question will be made, Who shall be judge, whether the prince or legislative act contrary to their trust? … To this I reply, The people shall be judge; for who shall be judge whether his trustee or deputy acts well, and according to the trust reposed in him, but he who deputes him…',
        source: LOCKE + ', §240',
        ...G,
      },
      {
        text: '…who so proper to judge as the body of the people, (who, at first, lodged that trust in him) how far they meant it should extend?',
        source: LOCKE + ', §242',
        ...G,
      },
      {
        text: '…revolutions happen not upon every little mismanagement in public affairs. Great mistakes in the ruling part, many wrong and inconvenient laws, and all the slips of human frailty, will be born by the people without mutiny or murmur.',
        source: LOCKE + ', §225',
        ...G,
      },
      {
        text: '…if a long train of abuses, prevarications and artifices, all tending the same way, make the design visible to the people, and they cannot but feel what they lie under, and see whither they are going…',
        source: LOCKE + ', §225',
        ...G,
      },
      {
        text: '…The people have no other remedy in this, as in all other cases where they have no judge on earth, but to appeal to heaven…',
        source: LOCKE + ', §168',
        ...G,
      },
    ],
    argument:
      'Locke answers “who judges?” with “the people”. The essay presses on what that answer leaves open. Having the authority to judge a breach does not guarantee being able to recognise one.',
    mechanic:
      'The Last Word sets the citizen’s remedy: petition, elections, recall, or review. In the citizen phase you find out whether the right you were given comes with the evidence and institutions you need to use it well.',
    distinction:
      'Locke places the people’s judgment primarily in the community. He allows individual appeal to heaven only where there is no judge on earth (§§168, 241–242). The game models individual action within collective institutions, and it treats unlawful resistance as possible but neither automatically right nor automatically wrong.',
    closeReading:
      'The answer in §240 is an analogy from private law: the one who “deputes” a trustee judges the trustee. §242 says who in particular: “the body of the people”, as the party that “lodged that trust” and knows “how far they meant it should extend”. §225 carries the epistemic weight. Abuses must form “a long train … all tending the same way”, and must “make the design visible”, so that people “cannot but feel” and “see”. Locke assumes that serious breaches become visible over time. The game’s Edict is one act, judged within one season, with the evidence scattered, sealed or contested. It tests the case §225 leaves aside.',
    competing: [
      'A collective reading stresses §242: the judge is the body of the people, acting through its constitutional voice.',
      'An individualist reading stresses §241 (“every man is judge for himself … whether another hath put himself into a state of war with him”) and §168, which leave judgment and the appeal to heaven open to “any single man”.',
      'A cautious reading emphasises §225: Locke’s threshold is high and patient, and the right of resistance is a last resort. A radical reading emphasises §§222 and 240 and the plain grant of judgment to the people.',
    ],
    objection:
      'The game’s central claim, that Locke’s answer “returns us to Plato’s problem”, may be unfair to Locke. §225 is itself an epistemic theory: Locke ties the people’s judgment to accumulated, visible patterns of abuse, not to single contested acts. Locke also wrote at length on education (Some Thoughts Concerning Education, 1693) and on the conduct of judgment. So he did not ignore the problem; he answered it with patience and the long run. The game puts the citizen in exactly the short-run, single-act situation his threshold was designed to exclude.',
    synthesis:
      'Evaluation, and the return to formation. The right to judge (§240) is not the same as access to evidence (the Records, the court, the Watch), or the intellectual resources to weigh it (the Academy), or the practical ability to act (the remedy). The citizen phase separates these four, and the essay’s claim is that Locke’s answer needs all of them.',
  },
  {
    id: 'hobbes-protection',
    thinker: 'Hobbes',
    work: 'Leviathan',
    ref: 'Chapter XXI (and XXIX on private judgment)',
    stage: 'authorization',
    quotes: [
      {
        text: 'The Obligation of Subjects to the Soveraign is understood to last as long, and no longer, than the power lasteth, by which he is able to protect them.',
        source: LEV + ', ch. XXI',
        ...G,
      },
      {
        text: 'For the right men have by Nature to protect themselves, when none else can protect them, can by no Covenant be relinquished.',
        source: LEV + ', ch. XXI',
        ...G,
      },
      {
        text: 'That every private man is Judge of Good and Evill actions.',
        source: LEV + ', ch. XXIX',
        ...G,
      },
    ],
    argument:
      'Even for Hobbes, obligation is tied to protection. If the Edict really protects the city, the Hobbesian case for obeying it is strong. If it does not, the question changes.',
    mechanic:
      'In the citizen phase, “Speak for the Edict” is a real option. In some civilizations it is the best-supported judgment the evidence allows. A strong lawful challenge to a justified Edict carries its own costs.',
    distinction:
      'This is not a claim that Hobbes would endorse any particular Edict. The third quotation is a doctrine Hobbes lists as seditious (ch. XXIX), not one he holds. He adds at once that it is true in the state of nature and where the law is silent.',
    closeReading:
      '“As long, and no longer” makes obligation conditional, and the condition is “the power … by which he is able to protect them”. That is a fact about capacity, not a judgment about justice. Chapter XXIX’s target is the doctrine “That every private man is Judge of Good and Evill actions”. Hobbes allows it “in such cases as are not determined by the Law”, so private judgment survives in the law’s silences. The game’s citizen phase lives in one of those silences.',
    competing: [
      'A de facto reading: obligation follows effective protection, whoever provides it. Some historians connect this to the debates over obedience to new regimes after 1649.',
      'A liberal-protective reading: the inalienable right of self-preservation and the “true liberties” of chapter XXI are real limits that the subject judges for himself.',
    ],
    objection:
      'On Hobbes’s own terms the citizen should not be weighing the Edict’s justification at all. The protection condition concerns whether the sovereign can protect, not whether a given edict was warranted, and private judgment of the Edict is the “seditious doctrine” of chapter XXIX. The game’s framing, which treats support as one verdict among several, already assumes a Lockean citizen.',
    synthesis:
      'Authorization meets evaluation. This entry keeps the game from caricaturing Hobbes: there is a principled case for obedience, and in some worlds it is the right one. It also shows the seam. Even Hobbes’s condition, protection, has to be judged by someone, with whatever evidence they have.',
  },
  {
    id: 'synthesis',
    thinker: 'Synthesis',
    work: 'Who Judges the Judge? (Yossi Pinchasi)',
    ref: 'The essay’s central argument, as summarised in the design brief',
    stage: 'all',
    quotes: [],
    argument:
      'Political authority helps people overcome the limits and conflicts of human judgment. But human judgment is still needed to recognise, authorise and evaluate that authority, and authority can shape the beliefs through which it is judged. Plato raises the formation of judgment, Machiavelli its conditions of perception, Hobbes its delegation, Locke its evaluation. Locke’s solution leads back to Plato’s problem: how do we cultivate people able to judge the judge well?',
    mechanic:
      'The founder builds the conditions of judgment. The citizen then has to judge under them. The revelation compares what happened, what was reported, what was believed and what could be found out, and it traces each difference back to the founding choice that produced it.',
    distinction:
      'The game is a thought experiment in the form of a fictional simulation. Its numbers are not measurements, and it never scores legitimacy. The essay itself was not available while the game was built; this summary follows the design brief and should be checked against the essay.',
    competing: [
      'The four-stage sequence can be read as a historical progression, each author answering a problem the previous one left open.',
      'It can also be read as four permanent dimensions of any political judgment, present in each author. On this reading the sequence is a device for exposition, not a claim about intellectual history.',
    ],
    objection:
      'The scheme is tidier than the texts. Plato is concerned with evaluating rulers too (Books VIII–IX). Hobbes cares about formation: chapter XVIII makes the sovereign “Judge of what Opinions and Doctrines are averse, and what conducing to Peace”. Locke cares about perception (§225). Assigning one stage to each author risks making each look narrower than he is.',
    synthesis:
      'The right to judge, access to evidence, the intellectual resources to weigh it, and the practical ability to act are four different things. Each founding decision distributes one of them, and the citizen phase shows what happens when only some are present.',
  },
]

export const COMPANION_INDEX: Record<string, CompanionEntry> = Object.fromEntries(COMPANION.map((e) => [e.id, e]))

/** Source ledger: each mechanic and the entries it rests on. */
export const LEDGER: { mechanic: string; entries: string[]; where: string }[] = [
  { mechanic: 'Separation of actual conditions from public perception', entries: ['mach-appearance', 'plato-myth'], where: 'sim/beliefs.ts (officialSpin, updateBeliefs)' },
  { mechanic: 'Educational frame (civic / critical / mixed) for each citizen group', entries: ['plato-education'], where: 'sim/beliefs.ts (frameFor); citizen comparison tool' },
  { mechanic: 'The founding story and its later use by the Edict', entries: ['plato-myth'], where: 'content/acts.ts (story); sim/citizen.ts (edictText, edictSupport)' },
  { mechanic: 'Qualification vs recognition in choosing rulers', entries: ['plato-moderation'], where: 'content/acts.ts (rule)' },
  { mechanic: 'Majority rule: the Assembly, the High Council’s binding majority, the two-thirds recall', entries: ['locke-consent', 'hobbes-sovereign'], where: 'content/acts.ts (rule: assembly; sovereign: council; remedy: recall); sim/citizen.ts (assembly motion)' },
  { mechanic: 'The people’s and the great’s humours; protection from domination', entries: ['mach-humours'], where: 'content/acts.ts (charter); pilots’ logs availability' },
  { mechanic: 'Managing appearances; flattering official accounts', entries: ['mach-appearance'], where: 'content/acts.ts (granary); sim/beliefs.ts (officialSpin)' },
  { mechanic: 'Access to records as the condition of judging rulers', entries: ['mach-records', 'locke-trust'], where: 'content/acts.ts (records); citizen archive action' },
  { mechanic: 'Coordination dilemma without a common power', entries: ['hobbes-war'], where: 'sim/engine.ts (winterMove)' },
  { mechanic: 'Forms of sovereign authority', entries: ['hobbes-sovereign'], where: 'content/acts.ts (sovereign)' },
  { mechanic: 'Who judges the arbiter', entries: ['hobbes-judge', 'locke-trust'], where: 'content/acts.ts (court); citizen tribunal action' },
  { mechanic: 'Investigating breaches of trust; emergency powers', entries: ['locke-trust'], where: 'content/acts.ts (oversight); citizen watchman & assembly actions' },
  { mechanic: 'Remedies; the people as judge', entries: ['locke-judge', 'locke-consent'], where: 'content/acts.ts (remedy); sim/citizen.ts (challengeMechanism)' },
  { mechanic: 'Obligation tied to protection; support as a defensible verdict', entries: ['hobbes-protection'], where: 'sim/citizen.ts (finalActions, resolveOutcome)' },
  { mechanic: 'Founder-to-citizen reversal; causal revelation', entries: ['synthesis'], where: 'sim/citizen.ts (traces); ui/Revelation.tsx' },
]
