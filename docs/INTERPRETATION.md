# The philosophical interpretation behind the game

*The Aporia of Sovereignty: Who Judges the Judge?* accompanies a Columbia Contemporary Civilization synthesis essay on Plato, Machiavelli, Hobbes and Locke. This document sets out, for each major mechanic, what the game takes from the texts, what it adds, and where it could be wrong.

## Read this first: what this document can and cannot claim

- **The essay was not supplied.** Neither was the course reader. The account of the essay's argument below follows the design brief's summary: Plato = the formation of judgment, Machiavelli = the perception of authority, Hobbes = the authorization of judgment, Locke = the evaluation of authority, and Locke's answer ("the people shall be judge") returns us to Plato's problem of education. Where this document says "the essay argues", read "the design brief says the essay argues". It should be checked against the essay itself.
- **Quotations are verbatim from Project Gutenberg texts, not from the course editions.** Every quotation below also appears in `src/content/companion.ts` and is checked automatically against the files in `sources/` (`tests/quotes.test.ts`). Translations and editions differ, so check each one against the assigned edition before citing it. Republic Stephanus numbers are standard references supplied by us; the Gutenberg file does not print them.
- **The game's numbers are not measurements.** They are the bookkeeping of a thought experiment. The game never scores legitimacy.

## The argument in one paragraph

Political authority exists because human judgment is limited and partial: people disagree, see only part of what matters, and judge in their own case. Yet authority is itself recognised, authorised and evaluated by human judgment, and it can shape the beliefs through which it is judged. Plato asks how judgment is *formed*. Machiavelli shows how authority is *perceived*: by "the eye" more than "the hand". Hobbes asks how judgment is *authorised*: handed to a common power so that disputes can end. Locke asks how authority is *evaluated*, and answers that "the people shall be judge". The essay's claim is that Locke's answer reopens Plato's question, because four things come apart: **the right to judge**, **access to the evidence**, **the intellectual resources to evaluate it**, and **the practical ability to act on the judgment**. The game's founder phase distributes these four things through ten decisions. The citizen phase then makes the player judge with whatever share of them the founding left.

Each section below follows the same plan: (1) the primary-text foundation; (2) the author's actual argument; (3) the tension the game picks up; (4) the game's interpretation; (5) how the mechanic expresses it; (6) original fictional or institutional extensions; (7) objections.

---

## 1. Who Shall Govern (Act I, `rule`)

**(1) Foundation.** *Republic* IV, 430d–432b. "And if there be any State in which rulers and subjects will be agreed as to the question who are to rule, that again will be our State?" (431d–e). "Most truly then may we deem temperance to be the agreement of the naturally superior and inferior, as to the right to rule of either, both in states and individuals." (432a)

**(2) Plato's argument.** Wisdom is in the rulers alone, but moderation "extends to the whole" (431e–432a). The ruled contribute a virtue of their own, which is agreement about who should rule. That agreement is good because it tracks a natural order of fitness to rule.

**(3) The tension.** Fitness to rule is a matter of knowledge. Recognising fitness is a matter of opinion, held by people who lack that knowledge. A city can have the one without the other.

**(4) Interpretation.** The game separates *qualification* (what the state can actually do) from *recognition* (whether the governed accept who governs), and makes the founder trade between them.

**(5) Mechanic.** Four options. **Examined Guardians** give the largest gain in capacity and concentration and lower participation and workers' trust. The inquiry "Count who can read the law" shows that an examination would admit almost nobody outside six landed families. **Elders** give stability through familiarity, at a cost in equity. The **Assembly of All** ("laws pass by majority") raises participation and lowers stability. **Elected Magistrates** split the difference. The choice also matters later: whether the city has an assembly at all (`hasAssembly` in `sim/citizen.ts`) partly depends on it.

**(6) Extensions.** The four constitutions, the literacy inquiry and the counsellors (Corvin Hale, Ilsa Marrow, Old Pell) are inventions. Plato offers no menu of constitutions here.

**(7) Objections.** For Plato, correct recognition is what correct formation produces. In a well-formed city qualification and recognition are not two goods to trade. The trade-off appears only where formation has failed, so the game may assume the failure the *Republic* is designed to prevent. Second, the Assembly and Magistrates rest on Lockean majority rule (§§95–99), which Plato would reject.

## 2. What the Children Will Learn (Act I, `academy`)

**(1) Foundation.** *Republic* IV, 441e–442d, with III, 401e–402a. "…the united influence of music and gymnastic will bring them into accord…" (441e–442a). The temperate soul is one in which the parts "are equally agreed that reason ought to rule, and do not rebel" (442c–d). The young are trained "even before he is able to know the reason why; and when reason comes he will recognise and salute the friend with whom his education has made him long familiar" (402a).

**(2) Plato's argument.** Agreement in the soul, like agreement in the city, is produced by formation that comes before reasoning and prepares a person to recognise good reasons when they arrive.

**(3) The tension.** If formation prepares recognition, it also prepares how authority will later be judged. The institution that forms judgment is not neutral toward the authority judgment will later assess. Hobbes says so outright: the sovereign is "Judge of what Opinions and Doctrines are averse, and what conducing to Peace" (*Leviathan* XVIII).

**(4) Interpretation.** Education decides the *frame* through which each group reads authority, and whether a citizen has a *method* for weighing opposed accounts.

**(5) Mechanic.** **Civic Curriculum**, **Open Schools of Inquiry**, or **Civic Core with Disputation**. `frameFor` (`sim/beliefs.ts`) gives each social group a civic, critical or mixed frame. The frame changes how much official spin a group discounts, how aware it is of misuse of power, and how much it supports the Edict. In the citizen phase the academy decides whether **"Weigh the accounts side by side"** is available. Under the civic curriculum it is closed unless the city's inquiry has reached 60, and the library offers only the Civic Catechism. It also decides how Ione's aunt reads the Edict: civic, "Hal would never betray the city"; open, "Ask who gains"; disputation, "I can argue both".

**(6) Extensions.** The three curricula, the Catechism and the disputation method are inventions. The game is careful not to make "critical" simply better. Open schools produce citizens who "only learn to doubt", and the open-frame aunt's question "can also reach a conclusion before the evidence does".

**(7) Objections.** Plato's education is differentiated by class and aims at knowledge of the good, not at a method for comparing sources. The game's question (which epistemic style should a whole citizenry have?) is a modern liberal question placed in a Platonic setting. A Platonist would also say that questioning not formed by knowledge leads toward the democratic soul of Book VIII, not toward good judgment.

## 3. The Tale of the Flood-Stones (Act I, `story`)

**(1) Foundation.** *Republic* III, 414b–415d. "…just one royal lie which may deceive the rulers, if that be possible, and at any rate the rest of the city" (414b–c). "Citizens, we shall say to them in our tale, you are brothers, yet God has framed you differently." (415a). The mobility clause: "…then nature orders a transposition of ranks…" (415b–c). On time: "…their sons may be made to believe in the tale, and their sons' sons, and posterity after them." (415c–d)

**(2) Plato's argument.** A just city needs a shared story of origin that gives each class its place and binds all as kin. The founders may not believe it, but later generations can. The story is meant to track merit, since children move between classes according to their "metal".

**(3) The tension.** A story can produce *sincere* agreement with an arrangement without *showing* that the arrangement deserves it. The generation that believes is not the generation that chose.

**(4) Interpretation.** The founding story is the earliest and deepest way authority shapes the beliefs by which it is later judged.

**(5) Mechanic.** **Sacred History**, **Founding Story**, **Records, Not the Tale**, or **Neither Teach nor Correct It**. "Sacred" raises cohesion and workers' belief and lowers inquiry. It adds to official spin (`officialSpin`) and, three acts later, it changes the Edict itself, which ends "As flint guards the lodestone, so the city guards its own; let the clay be steady." It also adds directly to support for the Edict (`edictSupportByGroup`). "Records" weakens the Edict's appeal but costs stability and cohesion.

**(6) Extensions.** The Tale, the stones and Teodor's lading lists are invented. The game deliberately *removes* Plato's mobility clause: the stones were assigned after the crossing according to land held upriver. The Tale is therefore closer to a hereditary corruption of the myth than to the myth itself, and the companion entry says so.

**(7) Objections.** Plato can reply that the myth is false about origins, not about justice. The city it supports is, by the *Republic*'s argument, really just, and the mobility clause guards against exactly the abuse the Flood-Stones represent. On this reply the game criticises a corrupted myth and then attributes the corruption to the genre. A further point: Jowett's "royal lie" is often rendered "noble lie", and the choice of translation colours how sinister the passage sounds.

## 4. The Harbour Charter (Act II, `charter`)

**(1) Foundation.** *The Prince* IX. "…the people do not wish to be ruled nor oppressed by the nobles, and the nobles wish to rule and oppress the people…". "…their object is more righteous than that of the nobles…". "…it is necessary for a prince to have the people friendly, otherwise he has no security in adversity."

**(2) Machiavelli's argument.** Every city contains two "humours". The people want not to be dominated, and the great want to dominate. A prince is safer with the people as friends, and their aim is the more decent one.

**(3) The tension.** Popular support depends partly on *real* protection, not only on appearances. And who holds economic power also decides who holds information.

**(4) Interpretation.** Perception has a material basis. What the people see of their ruler is shaped by whether they are actually protected, and by whose hands the city's records of fact pass through.

**(5) Mechanic.** **Protect the Ferrymen** (equity up, prosperity down, Houses' trust down sharply), **Grant the Charter to the Houses** (prosperity, dependence, corruption up), or **Divide the Charter**. The long-run effect is informational. If the Houses hold the charter, the pilots' logs, an independent record of what was at Gull Point, belong to House Keel, which supports the Edict, and the citizen cannot see them. If the guild holds it, the logs are available from a clerk who is "hardly a neutral party". The charter also decides what the guild was opposing when the Edict silenced it (`voteName`), and influences the other districts' behaviour in the winter.

**(6) Extensions.** The Houses, the guild, the wall and the logs are inventions. Linking economic interest to custody of evidence is the game's own step.

**(7) Objections.** In *The Prince*, protecting the people is valuable because it secures the prince. The game's moral framing (equity, domination) is closer to the *Discourses*. A strict reader would say the charter should be judged only by its effect on the stability of rule.

## 5. The Lean Years: granary disclosure (Act II, `granary`)

**(1) Foundation.** *The Prince* XVIII (with XVII, XIX). "…it is very necessary to appear to have them." "…men judge generally more by the eye than by the hand, because it belongs to everybody to see you, to few to come in touch with you. Every one sees what you appear to be, few really know what you are…". The prince must avoid what makes him "hated or contemptible" (XIX).

**(2) Machiavelli's argument.** Rule requires managing appearances, because most people know a ruler only by sight. This is a structural fact about the distance between ruler and ruled, not contempt for the many.

**(3) The tension.** If the many judge by "the eye", a ruler can win support by serving them, by managing how things look, or by both. The many cannot always tell which.

**(4) Interpretation.** The simulation has two layers. *Actual* conditions (security, prosperity, misuse of power) are kept separately from *perceived* ones. Here the two first visibly come apart.

**(5) Mechanic.** **Publish the True Count** costs perceived trust and security now and adds to the record. **Reassure, and Buy Quietly** raises perceived trust and security while actual prosperity falls and corruption rises. It also adds 14 to official spin for the rest of the game, and Hale's secret ledger appears in the next decision. **Ration Quietly, Disclose Later** is the middle course. The founder's ledger shows both columns. The citizen later sees only the perceived one.

**(6) Extensions.** The famine, Hale's ledger and the "precedent" mechanism are inventions.

**(7) Objections.** Machiavelli says "the vulgar are always taken by what a thing seems to be and by what comes of it" (XVIII). A reassurance followed by a good result might do no lasting damage at all. The game's permanent rise in spin is a design judgment that the text does not clearly support. In the other direction, honest disclosure in the game can backfire, with anger at "the government that told them", which keeps the mechanic from being a simple moral.

## 6. The House of Records (Act II, `records`)

**(1) Foundation.** *The Prince* XVIII: "…few really know what you are, and those few dare not oppose themselves to the opinion of the many, who have the majesty of the state to defend them; and in the actions of all men, and especially of princes, which it is not prudent to challenge, one judges by the result." Compare Locke §91: no one "who may fairly, and indifferently, and with authority decide".

**(2) Machiavelli's argument.** The few who know are silenced by the opinion of the many, backed by the state. Where there is no forum of appeal (the Italian is usually understood as "where there is no court to appeal to", which Marriott renders "which it is not prudent to challenge"), people judge by outcomes.

**(3) The tension.** If few can "touch" the ruler, then whoever decides *who* may touch has shaped everyone else's judgment in advance.

**(4) Interpretation.** Here the essay turns Machiavelli's problem of perception into an institutional question about access to evidence.

**(5) Mechanic.** **Independent, Open Archive** (any citizen may read it); **State Archive, Opened on Petition** (clerks decide what "touches the security of the city", and in pretext or excess worlds they refuse unless there is an independent Tribunal; in the others they grant or refuse by seeded chance; documents arrive redacted); **Sealed for Fifty Years** (the door does not open); **No Archive: A Free Press** (three broadsheets, one true, one false, one rumour, and nothing to check them against). The decision changes official spin, the odds of an "unknowable" reality, and, later, whether "withhold judgment; demand the evidence" can actually get the dispatches. An open archive that was starved of funds (record score below 35) yields only fragments. A right of access is only as good as the record it opens.

**(6) Extensions.** Machiavelli says nothing about archives. This decision is entirely the game's extension.

**(7) Objections.** Machiavelli's prince would prefer sealed records. The game uses his diagnosis for a remedy he would not offer. Also, by making open records the most reliable route to the truth, the game assumes that records are honest. It partly qualifies this in the "conflicting" reality, where two honest records disagree.

## 7. The Long Winter (Act III, `winter`)

**(1) Foundation.** *Leviathan* XIII–XIV. "…during the time men live without a common Power to keep them all in awe, they are in that condition which is called Warre…". "Where there is no common Power, there is no Law: where no Law, no Injustice." The first law of nature: "That every man, ought to endeavour Peace, as farre as he has hope of obtaining it; and when he cannot obtain it, that he may seek, and use, all helps, and advantages of Warre." (XIV)

**(2) Hobbes's argument.** Without a common power, prudent individual choices (anticipate, keep your own, arm yourself) produce general insecurity. War is "the known disposition" to fight, not only fighting itself.

**(3) The tension.** Each person's judgment is reasonable, and the sum is ruinous. The problem is not stupidity. It is the absence of anyone whose judgment settles the matter for all.

**(4) Interpretation.** The player should *feel* coordination failure before being asked to create a sovereign.

**(5) Mechanic.** Three months (`WINTER_ROUNDS = 3`). Each month the player, speaking for the Highlands, chooses to share or keep. Keeping pays a bonus of 2 whatever the others do, and each other district that shares pays 1.5. Only if all three share are the raiders repelled. If none shares they strike everywhere; otherwise they strike the most exposed district. The other districts' first move depends on earlier history (the city's cohesion, and whether the Houses hold the charter). After that they reciprocate and retaliate once "betrayed".

**(6) Extensions.** Districts in place of individuals, the payoffs and the raiders are inventions. Hobbes applies the logic to sovereigns "in the posture of Gladiators" (XIII) and to families (XVII), but not to districts.

**(7) Objections.** (a) The conditional first law ("as farre as he has hope") suggests an assurance problem, not a strict prisoner's dilemma. The game builds in dominance. (b) The AI districts play a repeated game with reciprocity, and in repeated games cooperation can emerge without a sovereign. A critic could say three rounds are tuned to produce Hobbes's result rather than test it. (c) Hobbes stresses the passions (competition, diffidence, glory), and the dilemma models only calculation.

## 8. A Common Power (Act III, `sovereign`)

**(1) Foundation.** *Leviathan* XVII–XVIII, XXIX. "And Covenants, without the Sword, are but Words…". "…upon one Man, or upon one Assembly of men, that may reduce all their Wills, by plurality of voices, unto one Will…". "I Authorise and give up my Right of Governing my selfe…". Against division: "for Powers divided mutually destroy each other" (XXIX).

**(2) Hobbes's argument.** People who disagree about what to do can still agree about *who decides*. By authorising one person or assembly they become authors of its acts, and its decisions bind.

**(3) The tension.** Authorising a judge solves disagreement by moving judgment somewhere else. It does not remove the need to judge whether the judge is doing its job.

**(4) Interpretation.** The three forms are three answers to the winter, each with real successes and real risks. All three are defensible, and the game says so.

**(5) Mechanic.** **A Lord Protector** brings the largest gains in security, capacity and concentration, the raids stop, and participation falls. **A High Council with Binding Power** ("majority decisions bind all") is slower, and once it deadlocks while a village burns. **A League of Districts** keeps local self-government and lets the old dilemma partly return. The choice names the authority that later issues the Edict, shapes the odds of each reality (through concentration and capacity), and decides whether the city has an assembly.

**(6) Extensions.** The three institutions and their personnel (Crane, Keel, Pell) are inventions. The League is included as the option Hobbes rejects (XXIX).

**(7) Objections.** The League receives real benefits where Hobbes predicts dissolution. The Protector's later abuses (the Night Lists) read concentrated power through Locke's "lions" (§93). A Hobbesian could say the act is staged against his conclusion. Majority rule inside the Council is Hobbesian ("plurality of voices") and Lockean (§§96–97) at once, and the game does not separate the two justifications.

## 9. Who Judges the Arbiter (Act III, `court`)

**(1) Foundation.** *Leviathan* XVIII: the sovereign holds "the Right of Judicature; that is to say, of hearing and deciding all Controversies, which may arise concerning Law, either Civill, or naturall, or concerning Fact". XXI: a subject with a controversy grounded on a prior law "hath the same Liberty to sue for his right, as if it were against a Subject; and before such Judges, as are appointed by the Soveraign". XXIX: setting a judge above the sovereign "is to make a new Soveraign; and again for the same reason a third, to punish the second; and so continually without end". Compare Locke §13: one man "has the liberty to be judge in his own case".

**(2) Hobbes's argument.** Subjects may have a hearing against the sovereign, before the sovereign's own judges, where the sovereign claims under law. There can be no judge *above* the sovereign, or the regress begins again.

**(3) The tension.** This is the game's title question in institutional form. Hobbes's answer is coherent, and Locke's objection (a judge in its own case recreates the state of nature, §§13, 91) is also coherent.

**(4) Interpretation.** The option closest to Hobbes is the **Court of the Sovereign**: a real hearing, with the final word kept in one place.

**(5) Mechanic.** **The Sovereign's Word is Final** (stricter than Hobbes: no hearing at all); **A Court of the Sovereign**; **An Independent Tribunal** (the second judge of XXIX; the sovereign complies "after a week in which nobody was quite sure whether it would"). In the citizen phase: with no court, "Petition the court for disclosure" is unavailable. A subordinate court "notes that the sovereign has certified necessity" and declines, which is the XXI distinction between claims under law and acts by "pretence of his Power". The Tribunal issues findings that depend on the reality. An independent court also makes the State Archive grant petitions, lets "withhold judgment" obtain the dispatches, and is what makes constitutional review strong.

**(6) Extensions.** The Highland requisition and the three courts are inventions.

**(7) Objections.** The game can simply stipulate that the sovereign obeys the Tribunal. In reality a second judge is stable only if the first chooses to obey it. The game shows that uncertainty without resolving it, which a Hobbesian will say understates the regress. From the other side, a constitutionalist will say the regress can stop at a *structure* of mutually checking institutions, which the game models only partly.

## 10. The Night Lists: oversight (Act IV, `oversight`)

**(1) Foundation.** Locke §13 ("judges in their own case"); §91 (no one "who may fairly, and indifferently, and with authority decide"); §93 ("…to be devoured by lions"); §149 ("only a fiduciary power… contrary to the trust reposed in them"); §222 (rulers who reduce the people "to slavery under arbitrary power… put themselves into a state of war with the people").

**(2) Locke's argument.** Government is a trust. A ruler who is the final judge of his own conduct is still in the state of nature with his subjects. The partiality that justified government reappears in government.

**(3) The tension.** Someone has to investigate those who hold power, and every candidate investigator (the government itself, judges, the public) has a cost: partiality, secrecy, or exposure.

**(4) Interpretation.** Who investigates a breach of trust decides what later citizens will be able to learn.

**(5) Mechanic.** **The Sovereign Investigates Itself** (emergency powers stay "standing"); **Judicial Inquiry, Powers under Review**; **Open the Lists; Let Powers Lapse** (informants exposed, security down); **Amnesty, and a Sunset Clause**. Generations later, Sergeant Tobin Ashby will speak to the citizen only if the Watch learned it could be questioned (public or judicial oversight). Under amnesty he refers to what was "concluded". Standing emergency powers add to the odds of an "excessive" reality, suspend the assemblies, and block the recall.

**(6) Extensions.** The Watch, the lists, Captain Ashby and the Saltmarsh plot are inventions. The game gives secrecy a real justification, since the plot was partly real.

**(7) Objections.** The lists are an executive emergency measure, closer to Locke's prerogative (§§159–168, power "to act according to discretion, for the public good") than to the legislative trust of §149. A Lockean might judge Captain Ashby more leniently. The game's vocabulary ("the Sovereign Investigates Itself") also puts a Lockean problem in Hobbesian terms.

## 11. The Last Word: remedy (Act IV, `remedy`)

**(1) Foundation.** Locke §240: "Who shall be judge…? … To this I reply, The people shall be judge; for who shall be judge whether his trustee or deputy acts well…". §242: "the body of the people". §225: "revolutions happen not upon every little mismanagement", but only when "a long train of abuses… make the design visible to the people". §168: "no other remedy… but to appeal to heaven". §§96–99: the body acts by the majority, "unless they expresly agreed in any number greater than the majority".

**(2) Locke's argument.** Those who entrusted power judge whether the trust has been broken. They judge as a body, slowly, once abuses form a visible pattern.

**(3) The tension.** The essay's central point. The *right* to judge is not *access* to evidence, nor the *resources* to weigh it, nor the *ability* to act on the judgment.

**(4) Interpretation.** The game gives the citizen a remedy and then shows whether it works, given everything else the founder built.

**(5) Mechanic.** **Petition Only** (the sovereign answers; its answer is final); **Periodic Elections** (the next is four years away when the Edict comes); **Recall by the Assembly** (two-thirds; fails if the Assembly is suspended under Standing Powers, and carries only if support for the Edict is low); **Constitutional Review** (strong only with an independent Tribunal; otherwise a court or commission that "upholds the Edict"). `challengeMechanism` and `resolveOutcome` in `sim/citizen.ts` implement these dependencies. They are the clearest case of a right that depends on other institutions to be usable.

**(6) Extensions.** The four remedies, the seven-year term and the two-thirds threshold are inventions. The threshold is the kind of "number greater than the majority" §99 permits.

**(7) Objections.** The strongest objection to the whole game is here. Locke's §225 is itself an epistemic theory. He ties the people's judgment to long, visible patterns of abuse, not to a single contested act judged within one season, and he wrote at length on education. So Locke did not overlook the problem. He answered it with patience and the long run. The game puts the citizen in exactly the short-run, single-act case that his threshold was designed to exclude. The essay's claim that Locke "returns us to Plato" has to show that this short-run case matters, for example because a single Edict can suspend the very assemblies through which a "long train" would be noticed. The Standing Powers mechanic gestures at that answer.

## 12. The citizen investigation (the Harbour Edict)

**(1) Foundation.** The whole sequence, and especially *Prince* XVIII (the eye and the hand), Locke §225 ("make the design visible") and §240.

**(2) The authors' arguments.** Machiavelli: most people see and do not touch. Locke: the people judge, and abuses become visible over time.

**(3) The tension.** A citizen with the right to judge may lack the evidence, the method, or the means.

**(4) Interpretation.** The founder built the conditions of judgment. The citizen now judges under them, with limited time.

**(5) Mechanic.** The citizen is Ione Pell, a copyist whose uncle is a guild steward. She has **five units of attention** and ten possible actions: the press, the archive (2), the family, the Watch sergeant, the pilots' logs, the library, the court (2), the Assembly debate, the market, and the comparison method. Each action's availability and content depend on founding decisions (records, charter, court, oversight, emergency powers, academy, story, rule). Evidence carries hidden reliability. The player can mark items credible or doubtful, record judgments with a confidence level, and revise them. The comparison tool reports only where the sources agree, "whether they are right depends on whether they could know what they claim". The final action is one of: speak for the Edict, comply silently, withhold judgment and demand the evidence, the lawful challenge the remedy allows, or join an unlawful blockade. The revelation then lists every founding choice that shaped what the citizen could see, built only from `traces()`, so that it never claims a causal link the simulation did not implement.

**(6) Extensions.** Everything in the Edict episode is invented. "Attention" as a scarce resource is the game's way of modelling that citizens cannot investigate everything.

**(7) Objections.** The citizen is a single investigator, while Locke's judge is "the body of the people" (§242). The game partly answers this with the market (what neighbours believe) and the Assembly (collective debate). It still puts individual epistemic virtue in the foreground, which may suit Plato better than Locke.

## 13. The six realities

**(1) Foundation.** Locke §93 (lions), §225 (mismanagement vs. a design); Hobbes XXI (obligation tied to protection); *Prince* XVIII (appearance vs. reality).

**(2) The authors' arguments.** Hobbes: if the sovereign protects, obey. Locke: distinguish "slips of human frailty" from "a long train of abuses". Machiavelli: what is seen may not be what is.

**(3) The tension.** The same Edict can be a justified defence, an overreach, a sincere mistake, a pretext, an honest conflict of records, or a question the city's records can no longer settle. From the outside these look alike.

**(4) Interpretation.** Judging authority well means telling these apart. Sometimes, if the city kept no record, it means recognising that they cannot be told apart.

**(5) Mechanic.** `realityWeights` in `sim/citizen.ts` draws one of six realities, seeded, from weights computed from the founded city. **Justified** rises with low corruption, capacity, concentration (better intelligence) and real threat. **Excessive** rises with concentration, threat and standing emergency powers. **Mistaken** rises with poor records and low inquiry. **Pretext** rises with corruption and concentration and falls with accountability (independent court, oversight, remedy, open records). **Conflicting** rises with institutional pluralism. **Unknowable** rises with poor records, a free press without an archive, and sealed records. The portrait shows these odds for each civilization, so the assumption is visible.

**(6) Extensions.** The six-way classification is the game's. "Unknowable" is a deliberate addition: the simulation "fixes no further fact here, because there was no further fact the city had preserved".

**(7) Objections.** The weights are a contestable theory. Making concentration raise the odds of pretext builds Locke's lions into the dice (as `docs/LIMITATIONS.md` already notes), and a Hobbesian would object. Making concentration also raise the odds of "justified" is a concession to Hobbes. Neither coefficient comes from the texts.

---

## Where the four-stage scheme is weakest

The scheme (formation → perception → authorization → evaluation) is tidier than the texts. Plato also evaluates rulers (Books VIII–IX). Hobbes cares about formation: the sovereign judges "what Opinions and Doctrines" may be taught (XVIII), and "the Actions of men proceed from their Opinions". Locke cares about perception (§225). The game uses the scheme as a way of organising the material, not as a claim that each author addresses only one stage. If the essay makes the stronger historical claim, that claim needs separate defence.

## Interpretive positions referred to

Where named scholars are mentioned in the companion, they are cited only for positions they are well known for: Karl Popper on the *Republic* (*The Open Society and Its Enemies*, 1945); Leo Strauss on Machiavelli (*Thoughts on Machiavelli*, 1958); Rousseau's remark that *The Prince* is "the book of republicans" (*Social Contract* III.6); David Gauthier (*The Logic of Leviathan*, 1969) and Gregory Kavka (*Hobbesian Moral and Political Theory*, 1986) on game-theoretic readings of Hobbes; C. B. Macpherson (*The Political Theory of Possessive Individualism*, 1962) and John Dunn (*The Political Thought of John Locke*, 1969) on Locke. Other competing readings are described as positions, not attributed. None of these works was consulted while writing this document. Check any attribution before relying on it in the essay.
