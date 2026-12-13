/**
 * The founder's history: four acts, ten decisions.
 *
 * Every option protects something and risks something else. Effects are
 * data, interpreted by the engine. The philosophical grounding of each
 * decision is in companion.ts, keyed by `companion`.
 */
import type { Delta } from '../sim/state'
import type { GameState, Institutions } from '../sim/types'

export interface Counsel {
  who: string
  role: string | ((s: GameState) => string)
  text: (s: GameState) => string
}

export interface Inquiry {
  id: string
  label: string
  reveal: (s: GameState) => string
}

export interface Option {
  id: string
  label: string
  summary: string
  protects: string
  risks: string
  inst?: Partial<Institutions>
  effect: Delta
  consequence: (s: GameState) => string
  /** what people say about it, which may differ from what it does */
  publicReading: (s: GameState) => string
  available?: (s: GameState) => boolean
  unavailable?: string
}

export interface Decision {
  id: string
  title: string
  question: string
  situation: (s: GameState) => string
  counsel: Counsel[]
  inquiries: Inquiry[]
  options: Option[]
  companion: string
  focus: string // building id on the map
  kind?: 'standard' | 'dilemma'
}

export interface Act {
  id: string
  numeral: string
  title: string
  epigraph: string
  /** where the epigraph comes from: a cited passage, or the game's own gloss */
  epiSource: string
  thinker: 'Plato' | 'Machiavelli' | 'Hobbes' | 'Locke'
  year: number
  intro: (s: GameState) => string
  decisions: Decision[]
}

const sov = (s: GameState) =>
  s.inst.sovereign === 'protector' ? 'the Protector' : s.inst.sovereign === 'council' ? 'the High Council' : s.inst.sovereign === 'league' ? 'the League Diet' : 'the government'

const rulers = (s: GameState) =>
  ({ guardians: 'the Examined Guardians', elders: 'the Elders of the founding houses', assembly: 'the Assembly', mixed: 'the elected Magistrates' })[s.inst.rule ?? 'mixed']

/* ------------------------------------------------------------------ */
/* ACT I — THE FOUNDING                                                */
/* ------------------------------------------------------------------ */

const actI: Act = {
  id: 'founding',
  numeral: 'I',
  title: 'The Founding',
  epigraph: 'A people must agree on who should rule before it can agree on anything else.',
  epiSource: 'The game’s gloss on Republic II–IV, not a quotation',
  thinker: 'Plato',
  year: 1,
  intro: (s) =>
    `The survivors of the drowned river-towns have come to rest on a shore between the hills and the sea. They have a harbour, a ford and a granary, and no settled law yet. They have asked you to found ${s.name}.`,
  decisions: [
    {
      id: 'rule',
      title: 'Who Shall Govern',
      question: 'Who should hold authority in the new city, and how should they be chosen?',
      focus: 'hall',
      companion: 'plato-moderation',
      situation: () =>
        'Disputes over the ford, the fields and the fishing rights are being settled by whoever shouts loudest. Everyone agrees that someone must decide. They do not agree on who.',
      counsel: [
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“Choose the able. Set examinations in law, reckoning and history, and let the ones who pass govern. A city does not trust a ship to whoever is most popular on deck.”',
        },
        {
          who: 'Ilsa Marrow',
          role: 'Schoolteacher',
          text: () =>
            '“The able will still need the rest of us to accept them. If the river wards can’t see themselves in whoever governs, they’ll obey only while they’re watched.”',
        },
        {
          who: 'Old Pell',
          role: 'Ferryman',
          text: () =>
            '“Let us choose. We may choose badly. But then at least it was our mistake.”',
        },
      ],
      inquiries: [
        {
          id: 'rule-literacy',
          label: 'Count who can read the law',
          reveal: () =>
            'Fewer than one in five settlers can read. Most of them belong to the six families who owned land upriver. An examination would, for now, admit almost nobody else.',
        },
        {
          id: 'rule-disputes',
          label: 'Sit in on the ford disputes',
          reveal: () =>
            'The disputes are mostly not about what is just. Each party is sure it is right. The real difficulty is that no one will accept anyone else as the one who decides.',
        },
        {
          id: 'rule-elders',
          label: 'Ask what the elders want',
          reveal: () =>
            'The elders of the founding families ask for no title. They ask to keep the lands they already hold. Their authority would be stable because it is familiar, and it would cost the landless the most.',
        },
      ],
      options: [
        {
          id: 'guardians',
          label: 'Examined Guardians',
          summary: 'Rulers chosen by trial of knowledge and character, trained for life.',
          protects: 'Competence and long-term planning',
          risks: 'The distance between ruling and being recognised as fit to rule',
          inst: { rule: 'guardians' },
          effect: {
            actual: { capacity: 14, concentration: 14, stability: 8, education: 4, equity: -4 },
            culture: { participation: -8, cohesion: 3 },
            groups: { officials: { trust: 12 }, scholars: { trust: 6 }, workers: { trust: -6 }, associations: { voice: -6 } },
          },
          consequence: () =>
            'The first examinations are held in the old granary loft. Eleven pass. Their judgments are careful and mostly sound, and almost no one outside the loft understands how they reach them.',
          publicReading: () => '“The clever ones govern now. Let’s hope they are as good as they are clever.”',
        },
        {
          id: 'elders',
          label: 'Elders of the Founding Houses',
          summary: 'Authority rests with the heads of the families who led the crossing.',
          protects: 'Continuity, familiarity, and quick consent',
          risks: 'Inherited standing can be confused with fitness to rule',
          inst: { rule: 'elders' },
          effect: {
            actual: { stability: 14, concentration: 10, equity: -8, capacity: 6 },
            culture: { cohesion: 6, participation: -4, dependence: 6 },
            groups: { houses: { trust: 15 }, workers: { trust: -3 }, merchants: { trust: 3 } },
          },
          consequence: () =>
            'The elders take their seats on the old stone bench by the ford. Disputes settle quickly because people already know whose word counts. Who sits on the bench has not changed since the crossing.',
          publicReading: () => '“It is how things were before the flood. Things worked, mostly.”',
        },
        {
          id: 'assembly',
          label: 'The Assembly of All',
          summary: 'Every household sends a voice; laws pass by majority.',
          protects: 'Participation and shared ownership of the law',
          risks: 'Slow, divided decisions when unity is most needed',
          inst: { rule: 'assembly' },
          effect: {
            actual: { stability: -6, capacity: -2, concentration: -12, equity: 6 },
            culture: { participation: 16, cohesion: 2, inquiry: 3 },
            groups: { workers: { trust: 10, voice: 10 }, associations: { trust: 8, voice: 10 }, houses: { trust: -10 } },
          },
          consequence: () =>
            'The first Assembly meets on the shingle and runs past dark. It passes a law on the ford, then repeals it, then passes it again. People come back the next week, and the week after that.',
          publicReading: () => '“At least now it’s ours.”',
        },
        {
          id: 'mixed',
          label: 'Elected Magistrates',
          summary: 'The households elect magistrates from among examined candidates.',
          protects: 'A balance between competence and consent',
          risks: 'Neither the excellence of guardians nor the ownership of an assembly',
          inst: { rule: 'mixed' },
          effect: {
            actual: { capacity: 5, stability: -3, concentration: 2, equity: 1 },
            culture: { participation: 6, inquiry: 2, cohesion: -2 },
            groups: { workers: { trust: 4 }, officials: { trust: 5 }, merchants: { trust: 5 } },
          },
          consequence: () =>
            'Candidates sit the examination, then stand before the households. The first magistrates are competent and reasonably popular. The examiners get blamed when a favourite fails.',
          publicReading: () => '“We choose, but only from those who passed. Fair enough, though who sets the test?”',
        },
      ],
    },
    {
      id: 'academy',
      title: 'What the Children Will Learn',
      question: 'What should the city’s first Academy teach?',
      focus: 'academy',
      companion: 'plato-education',
      situation: (s) =>
        `${rulers(s)} have granted a hall for an Academy. What children learn there will be what the next generation takes for granted, including how it thinks about those who govern it.`,
      counsel: [
        {
          who: 'Ilsa Marrow',
          role: 'Schoolteacher',
          text: () =>
            '“Teach them to ask why, and to keep asking. A citizen who can’t question the law can’t really agree to it either.”',
        },
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“Ilsa is right that questions matter. But these children are refugees from a city that tore itself apart. They need a shared floor to stand on before they argue about the architecture.”',
        },
        {
          who: 'Teodor Vane',
          role: 'Copyist',
          text: () =>
            '“Whatever you choose, it will look natural to them. They won’t remember there was a choice.”',
        },
      ],
      inquiries: [
        {
          id: 'acad-upriver',
          label: 'Ask why the old city fell',
          reveal: () =>
            'The survivors give three incompatible answers: the flood, the rebellion, the merchants. The old city’s schools had taught each faction its own history.',
        },
        {
          id: 'acad-teachers',
          label: 'Count the available teachers',
          reveal: () =>
            'There are nine teachers. Seven were trained in the old city’s civic schools. Two learned in private disputation circles. A curriculum built on disputation would depend heavily on those two for a decade.',
        },
      ],
      options: [
        {
          id: 'civic',
          label: 'A Common Civic Curriculum',
          summary: 'One curriculum for all: shared history, civic duties, the city’s laws.',
          protects: 'Shared understanding, solidarity, and ease of coordination',
          risks: 'A narrower range of ideas with which to judge the city itself',
          inst: { academy: 'civic' },
          effect: {
            actual: { education: 10, stability: 6, capacity: 4 },
            culture: { cohesion: 16, diversity: -14, inquiry: -8 },
            groups: { officials: { trust: 6 }, educators: { trust: 4 } },
          },
          consequence: () =>
            'The children learn the same songs, the same laws and the same history. Disputes in the market start to sound like each other, and so do the solutions.',
          publicReading: () => '“The children agree with each other more than we ever did. That must be good.”',
        },
        {
          id: 'open',
          label: 'Open Schools of Inquiry',
          summary: 'Many teachers, many texts; students examine every claim, including the city’s.',
          protects: 'Independent judgment and a wide range of ideas',
          risks: 'Disagreement, fragmentation, and slower common action',
          inst: { academy: 'open' },
          effect: {
            actual: { education: 8, stability: -4 },
            culture: { inquiry: 18, diversity: 16, cohesion: -8 },
            groups: { scholars: { trust: 10, voice: 8 }, educators: { trust: 8 }, officials: { trust: -4 } },
          },
          consequence: () =>
            'The schools multiply: a reading circle here, a disputation there. Students challenge the magistrates’ grammar and, sometimes, their reasons. Some learn to judge well. Some only learn to doubt.',
          publicReading: () => '“The young question everything. That’s either the city’s strength or its undoing.”',
        },
        {
          id: 'disputation',
          label: 'Civic Core, with Disputation',
          summary: 'A shared foundation, then formal training in arguing both sides.',
          protects: 'A common footing and the habit of weighing opposed arguments',
          risks: 'Neither as unifying nor as freeing as either alternative',
          inst: { academy: 'disputation' },
          effect: {
            actual: { education: 6, stability: -2 },
            culture: { cohesion: 4, inquiry: 6, diversity: 3 },
            groups: { educators: { trust: 6 }, scholars: { trust: 3 } },
          },
          consequence: () =>
            'Children learn the city’s laws, then argue for and against them in formal disputations. The teachers wonder whether the arguing is real or a ritual.',
          publicReading: () => '“They learn our ways, and they learn to argue about them. Very orderly.”',
        },
      ],
    },
    {
      id: 'story',
      title: 'The Tale of the Flood-Stones',
      question: 'How should the city keep its founding story?',
      focus: 'academy',
      companion: 'plato-myth',
      situation: () =>
        'The settlers tell a story: when the old city drowned, the river left a stone in every household. Lodestone for those who would steer, flint for those who would guard, river-clay for those who would build. It gives the scattered families one origin, and it gives each its place.',
      counsel: [
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“The Tale makes strangers into a people. It tells each family that its work is honourable. A story doesn’t need to be a chronicle to be true about what matters.”',
        },
        {
          who: 'Teodor Vane',
          role: 'Copyist',
          text: () =>
            '“I have the old lading lists. The families who hold lodestones were the ones who held land upriver. The stones were handed out a year after the crossing.”',
        },
        {
          who: 'Ilsa Marrow',
          role: 'Schoolteacher',
          text: () =>
            '“Children ask me whether the stones are real. I need to know what to say.”',
        },
      ],
      inquiries: [
        {
          id: 'story-lists',
          label: 'Read Teodor’s lading lists',
          reveal: () =>
            'The lists are genuine but incomplete. They show the stones were assigned after the crossing. They do not show whether the assignment was cynical, or a sincere attempt to restore an older order that worked.',
        },
        {
          id: 'story-households',
          label: 'Ask the clay-stone households',
          reveal: () =>
            'Most river-clay families are proud of the Tale. It says their work is sacred. A few have begun to ask why the clay never becomes lodestone.',
        },
      ],
      options: [
        {
          id: 'sacred',
          label: 'Teach the Tale as Sacred History',
          summary: 'The Tale is taught as true, and doubting it in the schools is discouraged.',
          protects: 'Unity, honour for every station, and willing cooperation',
          risks: 'Agreement produced by the story rather than by reasons citizens can check',
          inst: { story: 'sacred' },
          effect: {
            actual: { stability: 10 },
            culture: { cohesion: 14, inquiry: -8, diversity: -6 },
            groups: { workers: { trust: 6, belief: 8 }, houses: { trust: 6 }, scholars: { trust: -8 } },
          },
          consequence: () =>
            'Festival days begin with the Tale. Children press their household stones to their foreheads. Teodor’s lists go into a cedar box.',
          publicReading: () => '“We were chosen by the river. Each to our own work.”',
        },
        {
          id: 'framed',
          label: 'Teach it as a Founding Story',
          summary: 'Taught with reverence, as a story whose history is uncertain.',
          protects: 'Shared identity, held a little more loosely',
          risks: 'Children may hold neither the story nor the doubt firmly',
          inst: { story: 'framed' },
          effect: {
            actual: { stability: 2 },
            culture: { cohesion: 5, inquiry: 2 },
            groups: { workers: { trust: 1, belief: 2 }, educators: { trust: 4 }, houses: { trust: -5 } },
          },
          consequence: () =>
            'The Tale is sung at festivals and introduced in schools with the words “It is told that…”. Teodor’s lists are kept in the school library for anyone who asks. The lodestone families notice the qualification and resent it.',
          publicReading: () => '“Maybe it happened, maybe not. It’s ours either way.”',
        },
        {
          id: 'open',
          label: 'Teach the Records, Not the Tale',
          summary: 'Schools teach the documented history; the Tale is one opinion among many.',
          protects: 'Historical honesty, and citizens’ ability to check foundations',
          risks: 'Losing a shared story before anything else holds the city together',
          inst: { story: 'open' },
          effect: {
            actual: { stability: -6, records: 6 },
            culture: { cohesion: -8, inquiry: 10, diversity: 6 },
            groups: { scholars: { trust: 8 }, houses: { trust: -8 }, workers: { belief: -4 } },
          },
          consequence: () =>
            'Children learn that the lodestones were handed out after the crossing. Some clay families feel freed. Some feel robbed of something they valued. The lodestone families feel accused.',
          publicReading: () => '“So the stones meant nothing. What does?”',
        },
        {
          id: 'shelved',
          label: 'Neither Teach nor Correct It',
          summary: 'Leave the Tale to households; the Academy is silent; the lists are archived.',
          protects: 'Neutrality: the city takes no side on its own origin',
          risks: 'The story lives on unexamined, and in many versions',
          inst: { story: 'shelved' },
          effect: {
            actual: { records: 3 },
            culture: { diversity: 6, cohesion: -2 },
            groups: { scholars: { trust: 2 } },
          },
          consequence: () =>
            'The Academy says nothing. In the households the Tale changes from street to street, and each version flatters whoever is telling it.',
          publicReading: () => '“Everyone knows the Tale. Everyone knows a different one.”',
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* ACT II — THE PRICE OF POWER                                         */
/* ------------------------------------------------------------------ */

const actII: Act = {
  id: 'power',
  numeral: 'II',
  title: 'The Price of Power',
  epigraph: 'Every one sees what you appear to be, few really know what you are.',
  epiSource: 'Machiavelli, The Prince, ch. XVIII (tr. Marriott)',
  thinker: 'Machiavelli',
  year: 26,
  intro: (s) =>
    `A generation has passed. ${s.name} has a harbour full of masts, a market, and families grown rich on salt and grain. Those families want more. The ferrymen and porters who move their goods want to stop being pushed around.`,
  decisions: [
    {
      id: 'charter',
      title: 'The Harbour Charter',
      question: 'The Great Houses demand the harbour charter. The ferrymen demand protection. Whom do you satisfy?',
      focus: 'harbour',
      companion: 'mach-humours',
      situation: () =>
        'The Keel, Halloran and Vesk houses offer to fund the harbour wall in exchange for exclusive control of tolls and the salt trade. The Ferrymen’s Guild asks for fixed tolls and the right to refuse unsafe loads.',
      counsel: [
        {
          who: 'Dovan Keel',
          role: 'Merchant, House Keel',
          text: () =>
            '“Give us the charter and the wall goes up this year. Our ships, our risk, our capital. Without us this harbour is a beach.”',
        },
        {
          who: 'Jory Pell',
          role: 'Steward, Ferrymen’s Guild',
          text: () =>
            '“The Houses don’t want a wall. They want the gate. We’re not asking to rule anybody. We’re asking not to be ruled by Dovan Keel.”',
        },
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“Displease the Houses and they’ll take their ships to Saltmarsh. Displease the guild and they’ll stop working. Only one of those can be fixed with money.”',
        },
      ],
      inquiries: [
        {
          id: 'charter-books',
          label: 'Examine the Houses’ account books',
          reveal: () =>
            'The Houses can afford the wall without the charter. The charter would roughly triple their income from tolls within a decade.',
        },
        {
          id: 'charter-docks',
          label: 'Walk the docks at night',
          reveal: () =>
            'House overseers are already charging unofficial fees. Two ferrymen were beaten last month for refusing to pay. Nobody reported it.',
        },
      ],
      options: [
        {
          id: 'people',
          label: 'Protect the Ferrymen',
          summary: 'Fixed tolls, guild rights, and a public harbour wall paid for from city funds.',
          protects: 'Ordinary people’s protection from domination',
          risks: 'Angering the powerful, and slower growth',
          inst: { charter: 'people' },
          effect: {
            actual: { equity: 12, prosperity: -6, corruption: -4 },
            culture: { participation: 6, dependence: -6 },
            groups: { workers: { trust: 14 }, associations: { trust: 10, voice: 8 }, houses: { trust: -18 }, merchants: { trust: -4 } },
          },
          consequence: () =>
            'The guild’s rights are carved on the harbour steps. Building the wall from city funds takes three years. Two Keel ships now winter in Saltmarsh.',
          publicReading: () => '“The city stood with us against the Houses. We will remember that.”',
        },
        {
          id: 'houses',
          label: 'Grant the Charter to the Houses',
          summary: 'Exclusive tolls and the salt trade, in return for the wall and a share of revenue.',
          protects: 'Rapid growth and the cooperation of the powerful',
          risks: 'Dependence, inequality, and powerful families tied closely to government',
          inst: { charter: 'houses' },
          effect: {
            actual: { prosperity: 14, equity: -14, corruption: 8, capacity: 6 },
            culture: { dependence: 14, participation: -4 },
            groups: { houses: { trust: 18 }, merchants: { trust: 6 }, workers: { trust: -12 }, associations: { trust: -8 } },
          },
          consequence: () =>
            'The wall rises within a year and the harbour fills. The ferrymen now work for House overseers at House rates. The magistrates dine with House Keel on feast days.',
          publicReading: () => '“The harbour is booming. Some of us are booming less.”',
        },
        {
          id: 'balance',
          label: 'Divide the Charter',
          summary: 'Houses hold the salt trade; the city holds the tolls; the guild gets a seat on the harbour board.',
          protects: 'A bargain everyone can live with',
          risks: 'A compromise that satisfies no one and must be renegotiated',
          inst: { charter: 'balance' },
          effect: {
            actual: { prosperity: 4, equity: 1, corruption: 4, capacity: -3 },
            culture: { participation: 2 },
            groups: { houses: { trust: 4 }, workers: { trust: 4 }, merchants: { trust: 4 } },
          },
          consequence: () =>
            'The harbour board meets monthly and argues weekly. The wall goes up at a moderate pace. Nobody is grateful and nobody leaves.',
          publicReading: () => '“A sensible compromise, which is to say everyone is a little cheated.”',
        },
      ],
    },
    {
      id: 'granary',
      title: 'The Lean Years',
      question: 'The reserves are far lower than the public believes. What do you tell them?',
      focus: 'granary',
      companion: 'mach-appearance',
      situation: () =>
        'Two harvests have failed. The Granary Office has privately confirmed that reserves are at four-tenths of what everyone assumes. Grain prices are already rising on rumour.',
      counsel: [
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“If we publish the true count there will be a run on the granary by Thursday. People will hoard what they can carry and the poorest will starve first. Let me buy grain quietly abroad and say the bins are full. It will cost us, but no one will panic.”',
        },
        {
          who: 'Teodor Vane',
          role: 'Clerk of the Records',
          text: () =>
            '“If we lie about the grain, what will we say when we need to be believed about something else?”',
        },
        {
          who: 'Ilsa Marrow',
          role: 'Headmistress',
          text: (s) =>
            s.inst.academy === 'civic'
              ? '“My students will believe whatever the city tells them. Be sure it deserves that.”'
              : '“My students are already doing the arithmetic on the grain carts. They won’t believe you for long.”',
        },
      ],
      inquiries: [
        {
          id: 'granary-cause',
          label: 'Find out where the grain went',
          reveal: (s) =>
            s.inst.charter === 'houses'
              ? 'Part of the shortfall is the failed harvests. Part is grain the Houses exported at high prices under the new charter, which was legal and was hidden from no one who looked.'
              : 'The shortfall is mostly the failed harvests, worsened by poor storage records.',
        },
        {
          id: 'granary-panic',
          label: 'Ask the market wardens about panic',
          reveal: () =>
            'The wardens expect hoarding either way. If the truth is told, people hoard immediately and briefly. If it is hidden and comes out later, they hoard harder, and they stop trusting the next announcement.',
        },
      ],
      options: [
        {
          id: 'disclosed',
          label: 'Publish the True Count',
          summary: 'Announce the reserves and begin open rationing.',
          protects: 'Honest public reckoning and preparation',
          risks: 'Panic now, and blame falling on whoever told the truth',
          inst: { granary: 'disclosed' },
          effect: {
            actual: { stability: -8, prosperity: -4, records: 6, security: 4 },
            perceived: { trust: -10, security: -12 },
            culture: { inquiry: 4 },
            groups: { workers: { trust: -6 }, merchants: { trust: -8 }, scholars: { trust: 8 } },
          },
          consequence: () =>
            'Lines at the granary run around the square for a week. Then the rationing holds. People are angry at the government that told them, not at the weather.',
          publicReading: () => '“They let it get this bad and then they told us. Who let it get this bad?”',
        },
        {
          id: 'managed',
          label: 'Reassure, and Buy Quietly',
          summary: 'Declare the reserves sound; purchase grain abroad through private accounts.',
          protects: 'Calm, confidence, and orderly markets',
          risks: 'A hidden debt, and a precedent for managing what the public is allowed to know',
          inst: { granary: 'managed' },
          effect: {
            actual: { prosperity: -8, corruption: 6, stability: 4 },
            perceived: { trust: 8, security: 10 },
            groups: { workers: { trust: 4 }, merchants: { trust: 6 }, officials: { trust: 4 } },
          },
          consequence: () =>
            'The proclamation calms the market within a day. Grain arrives at night under House flags. The cost goes into a ledger kept by Corvin Hale and two clerks.',
          publicReading: () => '“The city is well stocked, thank the stones. Prices are already falling.”',
        },
        {
          id: 'quiet',
          label: 'Ration Quietly, Disclose Later',
          summary: 'Close granary bays “for repair”, cut rations, publish accounts after the harvest.',
          protects: 'Stability now and honesty later, if later comes',
          risks: 'Neither the full trust of disclosure nor the full calm of reassurance',
          inst: { granary: 'quiet' },
          effect: {
            actual: { stability: 2, prosperity: -3, corruption: 2, records: 2 },
            perceived: { trust: 2, security: 3 },
            groups: { workers: { trust: -2 }, officials: { trust: 2 } },
          },
          consequence: () =>
            'Bays close for “repairs”. Rations shrink a little each week. After the next harvest the accounts are published in a dry pamphlet that few people read. Those who do read it start asking questions.',
          publicReading: () => '“Funny how the repairs ended when the harvest came in.”',
        },
      ],
    },
    {
      id: 'records',
      title: 'The House of Records',
      question: 'Who will keep the city’s records, and who may read them?',
      focus: 'archive',
      companion: 'mach-records',
      situation: (s) =>
        `After the lean years, everyone agrees the city needs proper records of granaries, tolls, decisions and debts. ${s.inst.granary === 'managed' ? 'Corvin Hale’s private grain ledger would be among the first entries. ' : ''}The question is who keeps them, and who may read them.`,
      counsel: [
        {
          who: 'Teodor Vane',
          role: 'Clerk of the Records',
          text: () =>
            '“Give the archive to keepers who can’t be dismissed and open it to any citizen who asks. Records nobody can read are just a private memory.”',
        },
        {
          who: 'Corvin Hale',
          role: 'Steward of the Granary',
          text: () =>
            '“Some records need to be read. Others, like treaty terms and grain reserves in a siege, are weapons if the wrong person reads them. Keep them faithfully, and release them carefully.”',
        },
        {
          who: 'Wenna Holt',
          role: 'Printer',
          text: () =>
            '“Forget archives. Let anyone print anything. A hundred broadsheets will find the truth faster than one locked room.”',
        },
      ],
      inquiries: [
        {
          id: 'records-hale',
          label: 'Ask what Hale’s ledgers contain',
          reveal: (s) =>
            s.inst.granary === 'managed'
              ? 'The quiet grain purchases, and their cost: nearly a year of harbour revenue, bought on credit from the Houses.'
              : 'Ordinary accounts, mostly. Some treaty correspondence with Saltmarsh that would embarrass both sides.',
        },
        {
          id: 'records-press',
          label: 'Read a week of Holt’s broadsheets',
          reveal: () =>
            'They are lively and fearless. One prints a true account of the dock beatings. Two print rumours about poisoned wells that turn out to be false.',
        },
      ],
      options: [
        {
          id: 'open',
          label: 'An Independent, Open Archive',
          summary: 'Keepers hold office for life; any citizen may read nearly any record.',
          protects: 'Citizens’ ability to check what government did',
          risks: 'Sensitive matters exposed, and records that need skill to read',
          inst: { records: 'open' },
          effect: {
            actual: { records: 18, corruption: -5, capacity: -2 },
            culture: { inquiry: 5 },
            groups: { scholars: { trust: 10, access: 0.15 }, associations: { access: 0.1 }, officials: { trust: -6 }, houses: { trust: -6 } },
          },
          consequence: () =>
            'Teodor Vane becomes First Keeper. The archive’s doors open onto the square. Hardly anyone visits in the first year, but the ones who do take notes.',
          publicReading: () => '“The records are open. Not that I can read them, but someone can.”',
        },
        {
          id: 'state',
          label: 'A State Archive, Opened on Petition',
          summary: 'Records kept by government clerks; citizens may petition for access.',
          protects: 'Faithful records together with discretion over sensitive ones',
          risks: 'Government deciding which of its own records citizens may see',
          inst: { records: 'state' },
          effect: {
            actual: { records: 12, capacity: 4 },
            groups: { officials: { trust: 6 }, scholars: { trust: -2 } },
          },
          consequence: () =>
            'Clerks copy every decree in a fair hand. Petitions for access are usually granted. They are refused when the subject is sensitive, and the government decides what counts as sensitive.',
          publicReading: () => '“The records are kept. If you ask nicely, they’ll show you.”',
        },
        {
          id: 'sealed',
          label: 'Seal the Records for Fifty Years',
          summary: 'Records kept but closed until long after the decisions they record.',
          protects: 'Candid deliberation, and stability while memories are raw',
          risks: 'Citizens unable to check claims about their own government',
          inst: { records: 'sealed' },
          effect: {
            actual: { records: 8, stability: 6, corruption: 5, capacity: 4 },
            culture: { inquiry: -4 },
            groups: { officials: { trust: 10 }, houses: { trust: 4 }, scholars: { trust: -10 } },
          },
          consequence: () =>
            'Officials speak more freely in council, knowing nothing will be read for fifty years. The archive is a handsome building with one locked door.',
          publicReading: () => '“The council can be frank now. I suppose that’s good?”',
        },
        {
          id: 'broadsheets',
          label: 'No Archive: A Free Press Instead',
          summary: 'Anyone may print anything; the city keeps only minimal records.',
          protects: 'Many voices, fast exposure, and no single gatekeeper',
          risks: 'Plenty of information and little reliable record',
          inst: { records: 'broadsheets' },
          effect: {
            actual: { records: -4, corruption: -2 },
            culture: { inquiry: 6, diversity: 8, cohesion: -6 },
            groups: { scholars: { trust: 4, access: 0.08 }, workers: { access: 0.08 }, associations: { access: 0.08, voice: 6 } },
          },
          consequence: () =>
            'Six presses open in a season. The city is loud with accusations, some true. Nobody keeps the old issues.',
          publicReading: () => '“You can read anything now. Believing it is another matter.”',
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* ACT III — THE CRISIS OF ORDER                                       */
/* ------------------------------------------------------------------ */

const actIII: Act = {
  id: 'crisis',
  numeral: 'III',
  title: 'The Crisis of Order',
  epigraph: 'Each district reasons well. Together, they are ruined.',
  epiSource: 'The game’s gloss on Leviathan ch. XIII, not a quotation',
  thinker: 'Hobbes',
  year: 51,
  intro: (s) =>
    `Raiders from the Saltmarsh coast are burning farms in the upper valley. The winter is hard. The three districts of ${s.name} (the Highlands, the River Ward, and the Harbour) each have to decide whether to share grain and arms or keep them.`,
  decisions: [
    {
      id: 'winter',
      kind: 'dilemma',
      title: 'The Long Winter',
      question: 'You speak for the Highlands. Each winter month, will you share your grain and watchmen with the other districts, or keep them?',
      focus: 'walls',
      companion: 'hobbes-war',
      situation: () =>
        'If every district shares, the raiders find every road watched and every village fed. Keeping your own grain is the safe choice whatever the others do, and the others are reasoning the same way.',
      counsel: [
        {
          who: 'Maren Ashby',
          role: 'Captain, Highland Watch',
          text: () =>
            '“If we send our watchmen to the river and the River Ward keeps theirs home, the raiders will come over our hills.”',
        },
        {
          who: 'Jory Pell',
          role: 'Ferrymen’s Guild',
          text: () => '“Every district says it will share once the others do. So no one does.”',
        },
      ],
      inquiries: [],
      options: [],
    },
    {
      id: 'sovereign',
      title: 'A Common Power',
      question: 'The districts will accept a common authority. What form should it take?',
      focus: 'hall',
      companion: 'hobbes-sovereign',
      situation: () =>
        'Exhausted by the winter, the districts send word: they will give up their separate militias and granaries to a common authority if it can protect them. They do not agree on what that authority should be.',
      counsel: [
        {
          who: 'Halvard Crane',
          role: 'Commander of the Highland passes',
          text: () =>
            '“Give one person the power to decide and to be obeyed. If you split the power, the raiders only need to wait for the halves to quarrel.”',
        },
        {
          who: 'Aurel Keel',
          role: 'Head of House Keel',
          text: () =>
            '“A council of the districts and the Houses. One person can be wrong, or bought.”',
        },
        {
          who: 'Jory Pell',
          role: 'Ferrymen’s Guild',
          text: () =>
            '“Keep the districts. Bind them with a common treaty and a court. We didn’t survive the Houses to hand everything to one person in a tower.”',
        },
      ],
      inquiries: [
        {
          id: 'sov-raiders',
          label: 'Study how the raiders choose targets',
          reveal: () =>
            'The raiders strike wherever two districts are arguing over who should respond. Coordination matters more than numbers.',
        },
        {
          id: 'sov-crane',
          label: 'Ask what Crane would do with power',
          reveal: () =>
            'Crane is honest and capable. He is also certain he is right, and his captain, Maren Ashby, already keeps lists.',
        },
      ],
      options: [
        {
          id: 'protector',
          label: 'A Lord Protector',
          summary: 'One person holds the sword and the final word, with authority from all districts.',
          protects: 'Swift, unified protection; an end to the war of districts',
          risks: 'Everything depends on one judgment, and on its willingness to be questioned',
          inst: { sovereign: 'protector' },
          effect: {
            actual: { security: 18, threat: -18, concentration: 22, capacity: 16, stability: 10, corruption: 4 },
            culture: { participation: -10, cohesion: 6 },
            perceived: { security: 14 },
            groups: { watch: { trust: 14 }, officials: { trust: 8 }, scholars: { trust: -8 }, associations: { voice: -6 } },
          },
          consequence: () =>
            'Halvard Crane is acclaimed Protector in the square. Within a month the roads are watched and the raids stop. People sleep through the night. The district councils dissolve themselves.',
          publicReading: () => '“At last, someone in charge. The raids stopped. What more do you want?”',
        },
        {
          id: 'council',
          label: 'A High Council with Binding Power',
          summary: 'A council of districts and Houses whose majority decisions bind all.',
          protects: 'Common decisions without staking everything on one person',
          risks: 'Deadlock in emergencies, and Houses entrenched in the highest seat',
          inst: { sovereign: 'council' },
          effect: {
            actual: { security: 12, threat: -12, concentration: 12, capacity: 10, stability: 6, equity: -2 },
            perceived: { security: 8 },
            groups: { houses: { trust: 10 }, merchants: { trust: 6 }, workers: { trust: -2 } },
          },
          consequence: () =>
            'Nine seats around a long table. The raids slow, then stop. Twice the Council deadlocks while a village burns, and twice it is sorry.',
          publicReading: () => '“Better than one ruler. Slower, though.”',
        },
        {
          id: 'league',
          label: 'A League of Districts',
          summary: 'Districts keep their own militias, bound by treaty to a common Diet that coordinates.',
          protects: 'Local self-government and a check on central power',
          risks: 'Slower, partial protection, and the old dilemma returning under strain',
          inst: { sovereign: 'league' },
          effect: {
            actual: { security: 7, threat: -6, concentration: -4, capacity: 4, stability: -2 },
            culture: { participation: 10 },
            groups: { associations: { trust: 10, voice: 6 }, workers: { trust: 4 }, watch: { trust: -6 } },
          },
          consequence: () =>
            'The districts sign the League treaty. Coordination improves, mostly. The Highlands still post their own watch, and after a raid the Diet spends three days deciding whose fault it was.',
          publicReading: () => '“We still govern ourselves. That’s worth something, even in winter.”',
        },
      ],
    },
    {
      id: 'court',
      title: 'Who Judges the Arbiter',
      question: 'The common power is accused of wronging the Highlands. Who decides?',
      focus: 'tribunal',
      companion: 'hobbes-judge',
      situation: (s) =>
        `During the crisis ${sov(s)} requisitioned the Highland granary. The Highland families say the requisition went beyond what the emergency required${s.inst.charter === 'houses' ? ', and that the grain ended up in House Keel warehouses' : ''}. ${sov(s)} says it saved the valley. Someone has to decide, and the accused is the authority that decides disputes.`,
      counsel: [
        {
          who: 'Maren Ashby',
          role: 'Captain of the Watch',
          text: () =>
            '“If every decision can be appealed, nothing is ever decided. We made a common power so that disputes would end.”',
        },
        {
          who: 'Highland Delegate',
          role: 'Petitioner',
          text: () =>
            '“We gave up our arms on the promise of protection. Now the protector judges whether it protected us. Who would accept a trial where the accused is the judge?”',
        },
      ],
      inquiries: [
        {
          id: 'court-facts',
          label: 'Examine the requisition orders',
          reveal: (s) =>
            s.inst.charter === 'houses'
              ? 'The orders were lawful. About a third of the grain did go to House warehouses, as payment for ships used in the defence. Whether that was fair is a question the orders cannot answer.'
              : 'The orders were lawful and probably necessary in the first month. The second requisition is harder to justify.',
        },
      ],
      options: [
        {
          id: 'none',
          label: 'The Sovereign’s Word is Final',
          summary: 'No court above the common power; it hears and decides its own disputes.',
          protects: 'Finality, and the prevention of endless contest over who decides',
          risks: 'An interested party judging its own case',
          inst: { court: 'none' },
          effect: {
            actual: { stability: 8, concentration: 8, capacity: 4 },
            groups: { watch: { trust: 6 }, associations: { trust: -8 }, workers: { trust: -4 } },
          },
          consequence: (s) =>
            `${sov(s)} reviews its own requisition and finds it lawful. The Highland delegates go home. They do not go home convinced.`,
          publicReading: () => '“It decided. That’s what we made it for.”',
        },
        {
          id: 'subordinate',
          label: 'A Court of the Sovereign',
          summary: 'Judges appointed by and answerable to the common power hear the case.',
          protects: 'A formal hearing and reasons given, while keeping the final word in one place',
          risks: 'A court that cannot rule against the hand that appoints it',
          inst: { court: 'subordinate' },
          effect: {
            actual: { stability: 6, concentration: 4, records: 3 },
            groups: { officials: { trust: 4 }, associations: { trust: -2 } },
          },
          consequence: (s) =>
            `The court hears witnesses for nine days and publishes its reasons. It upholds the requisition and orders a small compensation, which ${sov(s)} pays.`,
          publicReading: () => '“There was a hearing, at least. With reasons.”',
        },
        {
          id: 'independent',
          label: 'An Independent Tribunal',
          summary: 'Judges with life tenure who may rule against the common power itself.',
          protects: 'A check on authority judging its own case',
          risks: 'A second final judge, and a new quarrel over whose word ends the matter',
          inst: { court: 'independent' },
          effect: {
            actual: { stability: -4, concentration: -8, capacity: -4, corruption: -4, records: 4 },
            culture: { inquiry: 3 },
            groups: { associations: { trust: 10 }, scholars: { trust: 8 }, watch: { trust: -8 } },
          },
          consequence: (s) =>
            `The Tribunal rules the second requisition unlawful. ${sov(s)} complies, slowly, after a week in which nobody was quite sure whether it would.`,
          publicReading: () => '“Even the government can lose. But what if one day it refuses to?”',
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* ACT IV — THE LIMITS OF TRUST                                        */
/* ------------------------------------------------------------------ */

const actIV: Act = {
  id: 'trust',
  numeral: 'IV',
  title: 'The Limits of Trust',
  epigraph: '… who shall be judge whether his trustee or deputy acts well, and according to the trust reposed in him, but he who deputes him …',
  epiSource: 'Locke, Second Treatise, §240 (excerpt)',
  thinker: 'Locke',
  year: 76,
  intro: (s) =>
    `The raids are a memory. ${s.name} is prosperous and, by most accounts, safe. A Watch sergeant has just left a bundle of papers on the steps of the Academy: the Night Lists.`,
  decisions: [
    {
      id: 'oversight',
      title: 'The Night Lists',
      question: 'The Watch kept lists and detained people without hearings. Who investigates, and what happens to its emergency powers?',
      focus: 'watch',
      companion: 'locke-trust',
      situation: (s) =>
        `The papers show that since the crisis the Watch has kept lists of “unreliable persons” and held ${s.actual.concentration > 55 ? 'dozens' : 'several'} of them without a hearing. Captain Ashby says the lists stopped a Saltmarsh plot. ${sov(s)}'s emergency powers, granted for the winter, were never formally ended.`,
      counsel: [
        {
          who: 'Maren Ashby',
          role: 'Captain of the Watch',
          text: () =>
            '“There was a plot. Two of the men on that list were carrying Saltmarsh silver. If you open the lists you name our informants and they die. Judge me if you like, but don’t make me hand the raiders a map.”',
        },
        {
          who: 'Sabine Vane',
          role: (s) => (s.inst.records === 'broadsheets' ? 'Printer, the Harbour Lantern' : 'Keeper of Records'),
          text: (s) =>
            s.inst.records === 'broadsheets'
              ? '“There is no archive to check the Watch against. Only the Watch has its own reports, and my presses can print rumours about them, nothing more.”'
              : s.inst.records === 'sealed'
              ? '“The Watch’s reports are sealed with everything else. Under our own law, nobody can check whether Captain Ashby is right for another twenty-five years.”'
              : '“The Watch’s reports exist. Whether anyone may read them is now your decision.”',
        },
        {
          who: 'Wren Marrow',
          role: 'Teacher, granddaughter of Ilsa',
          text: () =>
            '“One of my students was on that list for asking questions in class. He was held for eleven days.”',
        },
      ],
      inquiries: [
        {
          id: 'lists-plot',
          label: 'Check Ashby’s claim of a plot',
          reveal: () =>
            'There was a real Saltmarsh payment to two harbour men. Of the forty-one names on the lists, perhaps four had any connection to it.',
        },
        {
          id: 'lists-who',
          label: 'Read who is on the lists',
          reveal: (s) =>
            `Ferrymen, two teachers, a printer${s.inst.charter === 'houses' ? ', and three men who had sued House Keel' : ''}. Nobody from the Houses. Nobody from the Watch.`,
        },
      ],
      options: [
        {
          id: 'internal',
          label: 'The Sovereign Investigates Itself',
          summary: 'An internal review; emergency powers remain standing for future need.',
          protects: 'Secrecy of sources, continuity of protection, and one final judge',
          risks: 'Letting the accused decide whether it breached its trust',
          inst: { oversight: 'internal', emergency: 'standing' },
          effect: {
            actual: { concentration: 8, corruption: 6, security: 4, capacity: 4 },
            perceived: { awareness: -6 },
            groups: { watch: { trust: 10 }, scholars: { trust: -10 }, educators: { trust: -6 } },
          },
          consequence: (s) =>
            `${sov(s)}'s review finds “regrettable excesses” and dismisses two sergeants. The lists are returned to the Watch. The emergency powers stay in force, as a precaution.`,
          publicReading: () => '“It was looked into. Some heads rolled. Life goes on.”',
        },
        {
          id: 'tribunal',
          label: 'Judicial Inquiry, Powers under Review',
          summary: 'A judicial commission investigates in closed session; emergency powers continue only if periodically confirmed.',
          protects: 'Independent scrutiny without public exposure of sources',
          risks: 'Closed proceedings citizens must take on trust; reviewers dependent on what the Watch shows them',
          inst: { oversight: 'tribunal', emergency: 'reviewed' },
          effect: {
            actual: { corruption: -6, concentration: -4, records: 4 },
            groups: { associations: { trust: 4 }, watch: { trust: -4 }, scholars: { trust: 2 } },
          },
          consequence: (s) =>
            `${s.inst.court === 'independent' ? 'The Tribunal' : 'A specially convened commission'} sits in closed session for a season. It releases eleven people, censures Captain Ashby, and orders that emergency powers be re-confirmed every year.`,
          publicReading: () => '“Judges looked at it behind closed doors. I suppose they know.”',
        },
        {
          id: 'public',
          label: 'Open the Lists; Let Powers Lapse',
          summary: 'Public inquiry with records released; emergency powers end unless renewed in open session.',
          protects: 'Citizens’ ability to judge the Watch with their own eyes',
          risks: 'Informants exposed, the Watch demoralised, security weakened',
          inst: { oversight: 'public', emergency: 'sunset' },
          effect: {
            actual: { corruption: -10, concentration: -10, security: -6, capacity: -4, records: 8 },
            perceived: { awareness: 10 },
            culture: { inquiry: 4, participation: 4 },
            groups: { watch: { trust: -14 }, scholars: { trust: 8 }, associations: { trust: 6 }, workers: { trust: 2 } },
          },
          consequence: () =>
            'The lists are read aloud in the square. Two informants leave the city that night. The Watch marches past in silence. Detentions stop, and so do two investigations that may have mattered.',
          publicReading: () => '“Now we know. Whether we’re safer knowing is another question.”',
        },
        {
          id: 'amnesty',
          label: 'Amnesty, and a Sunset Clause',
          summary: 'Seal the matter, pardon all sides, and attach an expiry date to emergency powers.',
          protects: 'Social peace, and an end to the matter without a trial',
          risks: 'The past left unexamined, and no precedent for judging the next case',
          inst: { oversight: 'amnesty', emergency: 'sunset' },
          effect: {
            actual: { stability: 6, concentration: -4, records: -4 },
            perceived: { awareness: -4 },
            groups: { watch: { trust: 4 }, educators: { trust: -4 }, scholars: { trust: -6 } },
          },
          consequence: () =>
            'Everyone is pardoned: the detained, the detainers, the sergeant who leaked the lists. The emergency powers will lapse in ten years. The papers go into a box marked “Concluded”.',
          publicReading: () => '“Best to put it behind us.”',
        },
      ],
    },
    {
      id: 'remedy',
      title: 'The Last Word',
      question: 'When government breaches its trust, what may the people do?',
      focus: 'assembly',
      companion: 'locke-judge',
      situation: () =>
        'You are the last of the founding generation, and very old now. Before you step down, the city asks you to settle one thing: what happens the next time those who govern betray the people who trusted them?',
      counsel: [
        {
          who: 'Maren Ashby',
          role: 'Captain of the Watch',
          text: () =>
            '“Give the people the power to throw out their rulers and they’ll use it every time the bread is stale.”',
        },
        {
          who: 'Wren Marrow',
          role: 'Teacher',
          text: () =>
            '“A right you can’t use is only an ornament. Make sure ordinary people can actually use whatever you give them.”',
        },
        {
          who: 'Sabine Vane',
          role: (s) => (s.inst.records === 'broadsheets' ? 'Printer, the Harbour Lantern' : 'Keeper of Records'),
          text: () =>
            '“The people can only judge a breach if they can find out that a breach happened. Whatever remedy you choose, ask what they will know when they need it.”',
        },
      ],
      inquiries: [
        {
          id: 'remedy-history',
          label: 'Review the old city’s fall',
          reveal: () =>
            'The old river-city allowed recall by public vote. It was used eleven times in thirty years, twice wisely. The last recall started the civil war.',
        },
      ],
      options: [
        {
          id: 'petition',
          label: 'Petition Only',
          summary: 'Citizens may petition; the sovereign must answer, but its decision is final.',
          protects: 'Stability, and a single final judge, while keeping a channel for complaint',
          risks: 'Complaints that can be heard and then ignored',
          inst: { remedy: 'petition' },
          effect: {
            actual: { stability: 8, concentration: 6 },
            culture: { participation: -6 },
            groups: { watch: { trust: 4 }, associations: { voice: -6 } },
          },
          consequence: () =>
            'A bronze petition box is set into the wall of the Hall. It fills every week. Every petition receives a written reply.',
          publicReading: () => '“You can always write to them. They always write back.”',
        },
        {
          id: 'election',
          label: 'Periodic Elections',
          summary: 'Those who hold the highest office must stand for renewal every seven years.',
          protects: 'Regular, peaceful accountability',
          risks: 'Seven years is long; and voters judge by what they can see',
          inst: { remedy: 'election' },
          effect: {
            actual: { concentration: -6, stability: 2 },
            culture: { participation: 10 },
            groups: { workers: { voice: 6 }, associations: { voice: 6 } },
          },
          consequence: () =>
            'The first election is held in spring. The incumbents campaign on the safety of the roads, and they win.',
          publicReading: () => '“We get a say every seven years. In between we wait.”',
        },
        {
          id: 'recall',
          label: 'Recall by the Assembly',
          summary: 'A two-thirds vote of a citizens’ assembly may remove office-holders at any time.',
          protects: 'A direct, immediate remedy in the hands of the people',
          risks: 'Removal driven by panic, faction, or a skilled orator',
          inst: { remedy: 'recall' },
          effect: {
            actual: { concentration: -10, stability: -6 },
            culture: { participation: 14 },
            groups: { associations: { voice: 10, trust: 6 }, watch: { trust: -6 }, officials: { trust: -6 } },
          },
          consequence: () =>
            'A recall motion is filed within a month over harbour fees. It fails. People notice it could have passed.',
          publicReading: () => '“If they betray us, we can remove them. We just need two-thirds.”',
        },
        {
          id: 'review',
          label: 'Constitutional Review and Remonstrance',
          summary: 'Any citizen may bring government acts before a tribunal empowered to annul them.',
          protects: 'Ordinary citizens’ access to an authority above the government',
          risks: 'A judge of the judges, and the old question of who judges them',
          inst: { remedy: 'review' },
          effect: {
            actual: { concentration: -6, capacity: -3, records: 3 },
            culture: { participation: 6, inquiry: 3 },
            groups: { scholars: { trust: 6 }, associations: { trust: 4 }, officials: { trust: -4 } },
          },
          consequence: (s) =>
            s.inst.court === 'independent'
              ? 'Citizens begin to bring cases. The Tribunal annuls one harbour edict in its first year and upholds nine.'
              : s.inst.court === 'subordinate'
                ? 'Review is entrusted to the existing court. Its first decisions uphold the government, carefully, with long reasons.'
                : 'With no court above the sovereign, review is entrusted to a commission the sovereign appoints. Its reasons are careful, and they always run one way.',
          publicReading: () => '“If the law is broken, take it to the judges.”',
        },
      ],
    },
  ],
}

export const ACTS: Act[] = [actI, actII, actIII, actIV]

export const DECISION_INDEX: Record<string, Decision> = Object.fromEntries(
  ACTS.flatMap((a) => a.decisions.map((d) => [d.id, d])),
)

export function findOption(decisionId: string, optionId: string): Option | undefined {
  return DECISION_INDEX[decisionId]?.options.find((o) => o.id === optionId)
}
