/**
 * Delayed consequences. Each event fires during the interlude after an act,
 * if its condition holds. `deps` lists the decisions whose choices the
 * condition reads, so tests can verify every decision has later effects.
 */
import type { Delta } from '../sim/state'
import type { GameState } from '../sim/types'

export interface HistEvent {
  id: string
  after: number // act index after which it can fire
  deps: string[]
  when: (s: GameState) => boolean
  title: string
  text: (s: GameState) => string
  effect: (s: GameState) => Delta
}

const c = (s: GameState, d: string) => s.choices[d]
const sov = (s: GameState) =>
  s.inst.sovereign === 'protector' ? 'the Protector' : s.inst.sovereign === 'council' ? 'the High Council' : 'the League Diet'

export const EVENTS: HistEvent[] = [
  /* ---------- after Act I ---------- */
  {
    id: 'grad-civic',
    after: 0,
    deps: ['academy'],
    when: (s) => c(s, 'academy') === 'civic',
    title: 'The First Cohort',
    text: () =>
      'The Academy’s first graduates take up posts as clerks, wardens and teachers. They are quick to agree and quick to act. When a magistrate makes a doubtful ruling, nobody can quite say what is wrong with it.',
    effect: () => ({ culture: { cohesion: 8 }, actual: { stability: 4, capacity: 4 } }),
  },
  {
    id: 'grad-open',
    after: 0,
    deps: ['academy'],
    when: (s) => c(s, 'academy') === 'open',
    title: 'The Disputation in the Square',
    text: () =>
      'Graduates of the open schools hold a public disputation on whether the magistrates’ authority is just. It ends in a brawl. Two of the disputants later serve as magistrates, and they are good at it.',
    effect: () => ({ culture: { inquiry: 6, diversity: 4 }, actual: { stability: -5, education: 3 } }),
  },
  {
    id: 'grad-disp',
    after: 0,
    deps: ['academy'],
    when: (s) => c(s, 'academy') === 'disputation',
    title: 'The Formal Disputations',
    text: () =>
      'Every spring the Academy holds disputations: one student defends a law, another attacks it. Audiences pick sides. Most go home still believing what they believed before. A few change their minds.',
    effect: () => ({ culture: { inquiry: 2, cohesion: 1 } }),
  },
  {
    id: 'tale-sacred',
    after: 0,
    deps: ['story', 'rule'],
    when: (s) => c(s, 'story') === 'sacred',
    title: 'The Festival of Stones',
    text: (s) =>
      c(s, 'rule') === 'elders' || c(s, 'rule') === 'guardians'
        ? 'At the Festival of Stones, the lodestone households lead the procession and the clay households follow. That those who govern carry lodestones now seems as natural as the tide.'
        : 'At the Festival of Stones every household carries its stone. Across the city people argue about law and agree about the Tale.',
    effect: (s) => ({
      culture: { cohesion: 6 },
      actual: { concentration: c(s, 'rule') === 'elders' || c(s, 'rule') === 'guardians' ? 5 : 0 },
      groups: { workers: { belief: 6 } },
    }),
  },
  {
    id: 'tale-open',
    after: 0,
    deps: ['story'],
    when: (s) => c(s, 'story') === 'open',
    title: 'The Rival Tales',
    text: () =>
      'With no shared Tale, each quarter tells its own story of the founding. The River Ward’s version makes the ferrymen the heroes. The Houses commission a history of their own.',
    effect: () => ({ culture: { cohesion: -4, inquiry: 3 }, groups: { houses: { trust: -4 } } }),
  },
  {
    id: 'tale-framed',
    after: 0,
    deps: ['story'],
    when: (s) => c(s, 'story') === 'framed',
    title: '“It Is Told That…”',
    text: () =>
      'Children grow up loving the Tale and also knowing it was put together after the crossing. Asked whether it is true, most give an answer their teachers like: “True in what it asks of us.”',
    effect: () => ({ culture: { cohesion: 3, inquiry: 2 } }),
  },
  {
    id: 'tale-shelved',
    after: 0,
    deps: ['story'],
    when: (s) => c(s, 'story') === 'shelved',
    title: 'Tales in Every Street',
    text: () =>
      'The Academy says nothing, so households fill the silence. By now there are a dozen Tales. In one of them, the founders were the ones who flooded the old city.',
    effect: () => ({ culture: { diversity: 5, cohesion: -3 } }),
  },
  {
    id: 'rule-guardians',
    after: 0,
    deps: ['rule', 'academy'],
    when: (s) => c(s, 'rule') === 'guardians',
    title: 'The Closed Examinations',
    text: (s) =>
      c(s, 'academy') === 'open'
        ? 'Open-school graduates start passing the Guardian examinations. The circle of rulers widens, along with the range of views inside it.'
        : 'Year after year, the examinations are passed by the children of those who passed them before. The Guardians govern well and are not much like the governed.',
    effect: (s) =>
      c(s, 'academy') === 'open'
        ? { actual: { capacity: 6, equity: 2 } }
        : { actual: { capacity: 6, equity: -5, concentration: 4 }, groups: { workers: { trust: -4 } } },
  },
  {
    id: 'rule-assembly',
    after: 0,
    deps: ['rule', 'academy'],
    when: (s) => c(s, 'rule') === 'assembly',
    title: 'The Assembly Learns',
    text: (s) =>
      c(s, 'academy') === 'civic'
        ? 'The Assembly gets faster as the speakers come to share one way of talking. Fewer motions fail. Fewer dissenting speeches are made.'
        : 'The Assembly gets slower and sharper. It takes three sessions to pass the harbour budget, and it catches two errors in it.',
    effect: (s) =>
      c(s, 'academy') === 'civic'
        ? { actual: { stability: 6, capacity: 4 }, culture: { participation: 4 } }
        : { actual: { stability: -3, corruption: -3 }, culture: { participation: 6 } },
  },
  {
    id: 'rule-elders',
    after: 0,
    deps: ['rule'],
    when: (s) => c(s, 'rule') === 'elders',
    title: 'The Bench Hardens',
    text: () =>
      'The elders’ sons inherit their seats on the stone bench. The bench is respected and predictable. It is not answerable to anyone.',
    effect: () => ({ actual: { concentration: 5, equity: -4, stability: 4 } }),
  },
  {
    id: 'rule-mixed',
    after: 0,
    deps: ['rule'],
    when: (s) => c(s, 'rule') === 'mixed',
    title: 'Magistrates and Examiners',
    text: () =>
      'Elections become contests between the examiners’ favourites and the wards’ favourites. Twice the two sides deadlock and the city goes a season without magistrates. The ones who win both tend to last.',
    effect: () => ({ actual: { capacity: 2, stability: -2 }, culture: { participation: 3 } }),
  },

  /* ---------- after Act II ---------- */
  {
    id: 'granary-calm',
    after: 1,
    deps: ['granary'],
    when: (s) => c(s, 'granary') === 'managed',
    title: 'The Calm Held',
    text: () =>
      'There was no run and no panic. Prices fell back within a month and nobody starved. The people credited the government for steady hands, and they were not entirely wrong.',
    effect: () => ({ actual: { stability: 4, security: 2 }, groups: { workers: { trust: 4 }, merchants: { trust: 5 } } }),
  },
  {
    id: 'deficit-hidden',
    after: 1,
    deps: ['granary'],
    when: (s) => c(s, 'granary') === 'managed',
    title: 'The Quiet Debt',
    text: () =>
      'The grain bought in secret has to be paid for. The city owes the Houses nearly a year of harbour revenue, quietly, and the Houses know it.',
    effect: () => ({ actual: { prosperity: -6, corruption: 5 }, culture: { dependence: 6 }, groups: { houses: { trust: 6 } } }),
  },
  {
    id: 'deficit-exposed',
    after: 1,
    deps: ['granary', 'records'],
    when: (s) => c(s, 'granary') === 'managed' && (c(s, 'records') === 'open' || c(s, 'records') === 'broadsheets'),
    title: 'Hale’s Ledger',
    text: (s) =>
      c(s, 'records') === 'open'
        ? 'A student at the open archive finds Corvin Hale’s grain ledger. The River Ward learns that during the Lean Years the granaries were nearly empty and the government said they were full.'
        : 'A broadsheet prints a copy of Corvin Hale’s grain ledger, alongside two forgeries. Nobody can tell which is which.',
    effect: (s) =>
      c(s, 'records') === 'open'
        ? { actual: { corruption: -5 }, groups: { workers: { trust: -8 }, scholars: { trust: -6, belief: -10 }, associations: { belief: -8 } } }
        : { groups: { workers: { trust: -4 }, scholars: { belief: -4 } }, culture: { cohesion: -3 } },
  },
  {
    id: 'deficit-buried',
    after: 1,
    deps: ['granary', 'records'],
    when: (s) => c(s, 'granary') === 'managed' && (c(s, 'records') === 'sealed' || c(s, 'records') === 'state'),
    title: 'The Ledger Filed Away',
    text: () =>
      'Corvin Hale’s grain ledger goes into the House of Records like any other document. Nobody asks to see it. Nobody knows there is anything to ask about.',
    effect: () => ({ actual: { corruption: 3 } }),
  },
  {
    id: 'granary-run',
    after: 1,
    deps: ['granary', 'academy'],
    when: (s) => c(s, 'granary') === 'disclosed' && s.culture.cohesion < 42,
    title: 'The Run on the Granary',
    text: () =>
      'The truth started the panic Hale had predicted. Those who could carry grain hoarded it, the poorest went short for a winter, and two warehouses burned. People remember that the government was honest, and that honesty cost them.',
    effect: () => ({ actual: { security: -3, prosperity: -5, stability: -4 }, groups: { workers: { trust: -6 }, merchants: { trust: -4 } } }),
  },
  {
    id: 'granary-vindicated',
    after: 1,
    deps: ['granary', 'academy'],
    when: (s) => c(s, 'granary') === 'disclosed' && s.culture.cohesion >= 42,
    title: 'The Rationing Held',
    text: () =>
      'The open rationing worked: nobody starved and the debt stayed small. Years later, people still say that when the city tells you something is bad, it really is bad. That is how they say it is honest.',
    effect: () => ({ actual: { security: 4, prosperity: 3 }, groups: { workers: { trust: 6 }, merchants: { trust: 6 } } }),
  },
  {
    id: 'granary-quiet',
    after: 1,
    deps: ['granary'],
    when: (s) => c(s, 'granary') === 'quiet',
    title: 'The Repairs',
    text: () =>
      '“Granary repairs” becomes a market joke for a hidden shortage. Prices rise whenever a bay is closed, even for real repairs.',
    effect: () => ({ actual: { prosperity: -2 }, culture: { inquiry: 2 } }),
  },
  {
    id: 'house-rise',
    after: 1,
    deps: ['charter'],
    when: (s) => c(s, 'charter') === 'houses',
    title: 'The Houses Rise',
    text: () =>
      'House Keel builds a counting-house taller than the Hall. Highland farmers now sell grain at House prices or not at all. Many Highland sons go to sea under House flags.',
    effect: () => ({ actual: { prosperity: 8, equity: -8, threat: 4 }, culture: { dependence: 8 }, groups: { workers: { trust: -4 }, houses: { voice: 6 } } }),
  },
  {
    id: 'house-flight',
    after: 1,
    deps: ['charter'],
    when: (s) => c(s, 'charter') === 'people',
    title: 'The Ferrymen’s Steps',
    text: () =>
      'The guild’s carved rights are worn smooth by feet. Two Houses moved their trade to Saltmarsh and grumble from there. The harbour is smaller and fairer, and the ferrymen vote.',
    effect: () => ({ actual: { prosperity: -4, equity: 4 }, groups: { associations: { voice: 6 }, workers: { voice: 4 } } }),
  },
  {
    id: 'harbour-board',
    after: 1,
    deps: ['charter'],
    when: (s) => c(s, 'charter') === 'balance',
    title: 'The Harbour Board',
    text: () =>
      'The harbour board has outlasted three Keels and two guild stewards. It is famously dull, and the harbour runs.',
    effect: () => ({ actual: { stability: 4, prosperity: 2 } }),
  },
  {
    id: 'press-war',
    after: 1,
    deps: ['records'],
    when: (s) => c(s, 'records') === 'broadsheets',
    title: 'The Pamphlet War',
    text: () =>
      'Three presses accuse House Keel of poisoning the River Ward wells. They are wrong. A fourth press reports that House Keel has been bribing the harbour board. It is right, and nobody believes it.',
    effect: () => ({ culture: { cohesion: -4, inquiry: 2 }, actual: { corruption: -2 } }),
  },
  {
    id: 'archive-readers',
    after: 1,
    deps: ['records'],
    when: (s) => c(s, 'records') === 'open',
    title: 'The Readers',
    text: () =>
      'A small group of regular readers forms at the archive: a retired ferryman, two students, a House clerk. They publish nothing. They know more than anyone.',
    effect: () => ({ actual: { records: 6 }, culture: { inquiry: 4 } }),
  },
  {
    id: 'archive-discretion',
    after: 1,
    deps: ['records'],
    when: (s) => c(s, 'records') === 'state',
    title: 'The Clerks’ Discretion',
    text: () =>
      'Of a hundred petitions to the State Archive, ninety are granted. The ten refused are the ones the petitioners most wanted to see.',
    effect: () => ({ actual: { records: 4 } }),
  },
  {
    id: 'archive-sealed',
    after: 1,
    deps: ['records'],
    when: (s) => c(s, 'records') === 'sealed',
    title: 'The Locked Door',
    text: () =>
      'Council debates get franker. Rumours about them get wilder. People call the sealed archive “the Silence”, mostly with affection.',
    effect: () => ({ actual: { stability: 3 }, culture: { inquiry: -3 } }),
  },

  /* ---------- after Act III ---------- */
  {
    id: 'protector-peace',
    after: 2,
    deps: ['sovereign'],
    when: (s) => c(s, 'sovereign') === 'protector',
    title: 'The Protector’s Peace',
    text: () =>
      'Twenty years without a raid. Children grow up who have never seen a farm burn. The Protector’s household becomes a court, and the court keeps its own lists.',
    effect: () => ({ actual: { security: 8, threat: -10, corruption: 6, concentration: 6 }, culture: { participation: -6 } }),
  },
  {
    id: 'council-seats',
    after: 2,
    deps: ['sovereign', 'charter'],
    when: (s) => c(s, 'sovereign') === 'council',
    title: 'Three Seats',
    text: (s) =>
      c(s, 'charter') === 'houses'
        ? 'Three of the nine Council seats now belong to the Houses by custom. The Council’s grain policy is very good for grain merchants.'
        : 'The Council settles into routine. Its minutes are long, its decisions moderate, and nobody can name its members.',
    effect: (s) =>
      c(s, 'charter') === 'houses'
        ? { actual: { corruption: 6, equity: -4 } }
        : { actual: { stability: 4, security: 3 } },
  },
  {
    id: 'league-friction',
    after: 2,
    deps: ['sovereign'],
    when: (s) => c(s, 'sovereign') === 'league',
    title: 'The Diet Argues',
    text: () =>
      'The League holds together. Twice the Highlands threaten to withdraw. Saltmarsh raiders test the gaps between district watches every few summers, and sometimes find them.',
    effect: () => ({ actual: { threat: 4, security: -2 }, culture: { participation: 6 } }),
  },
  {
    id: 'court-against',
    after: 2,
    deps: ['court'],
    when: (s) => c(s, 'court') === 'independent',
    title: 'The First Ruling Against',
    text: (s) =>
      `The Tribunal rules against ${sov(s)} a second time, over harbour tariffs. ${sov(s)} complies. People begin to think of the Tribunal as part of the city’s architecture.`,
    effect: () => ({ actual: { corruption: -3, capacity: -2 }, groups: { associations: { belief: 6 }, scholars: { belief: 6 } } }),
  },
  {
    id: 'court-confirms',
    after: 2,
    deps: ['court'],
    when: (s) => c(s, 'court') === 'subordinate',
    title: 'The Court Confirms',
    text: (s) =>
      `In twenty-five years the court has never ruled against ${sov(s)}. Its judgments are learned and humane, and always agree with the government in the end.`,
    effect: () => ({ actual: { stability: 3 }, groups: { scholars: { belief: -4 } } }),
  },
  {
    id: 'highland-grievance',
    after: 2,
    deps: ['court'],
    when: (s) => c(s, 'court') === 'none',
    title: 'The Highland Grievance',
    text: () =>
      'Highland families still tell the story of the requisition as a theft. They obey. They don’t volunteer.',
    effect: () => ({ groups: { associations: { trust: -6 }, workers: { trust: -3 } }, actual: { stability: 2 } }),
  },
  {
    id: 'watch-lists',
    after: 2,
    deps: ['sovereign', 'court'],
    when: () => true,
    title: 'The Watch Keeps Lists',
    text: (s) =>
      s.inst.court === 'independent'
        ? 'Under the winter’s emergency authority the Watch has begun keeping lists, quietly, in case the Tribunal objects.'
        : 'Under the winter’s emergency authority the Watch has begun keeping lists. No one has told it to stop.',
    effect: (s) => ({ actual: { corruption: s.actual.concentration > 50 ? 7 : 3, concentration: s.inst.court === 'independent' ? 0 : 3 } }),
  },

  /* ---------- after Act IV (the founder's era ends) ---------- */
  {
    id: 'lists-return',
    after: 3,
    deps: ['oversight'],
    when: (s) => c(s, 'oversight') === 'internal',
    title: 'The Lists Return',
    text: () =>
      'The two dismissed sergeants were quietly rehired. The lists were never destroyed. They have only been retitled.',
    effect: () => ({ actual: { corruption: 6, concentration: 4 } }),
  },
  {
    id: 'annual-review',
    after: 3,
    deps: ['oversight'],
    when: (s) => c(s, 'oversight') === 'tribunal',
    title: 'The Annual Review',
    text: () =>
      'Every spring, judges review the emergency powers in closed session and renew them. Twice they renew them with conditions, and once they don’t.',
    effect: () => ({ actual: { corruption: -3 } }),
  },
  {
    id: 'watch-weakened',
    after: 3,
    deps: ['oversight'],
    when: (s) => c(s, 'oversight') === 'public',
    title: 'The Humbled Watch',
    text: () =>
      'The Watch recruits poorly for a decade. Saltmarsh agents work more openly in the harbour. Nobody has been detained without a hearing since.',
    effect: () => ({ actual: { security: -4, threat: 6, corruption: -4 } }),
  },
  {
    id: 'concluded',
    after: 3,
    deps: ['oversight'],
    when: (s) => c(s, 'oversight') === 'amnesty',
    title: 'Concluded',
    text: () =>
      'The box marked “Concluded” sits in a cellar. Within a generation, “the Night Lists” is a phrase whose meaning people half remember.',
    effect: () => ({ actual: { records: -3, stability: 3 } }),
  },
  {
    id: 'emergency-normal',
    after: 3,
    deps: ['oversight'],
    when: (s) => s.inst.emergency === 'standing',
    title: 'The Standing Powers',
    text: (s) =>
      `${sov(s)}'s emergency powers have been in force for fifty years. People rarely notice them. They are written into every new ordinance as a matter of course.`,
    effect: () => ({ actual: { concentration: 5 } }),
  },
  {
    id: 'remedy-election',
    after: 3,
    deps: ['remedy'],
    when: (s) => c(s, 'remedy') === 'election',
    title: 'Seven-Year Seasons',
    text: () =>
      'Three elections have come and gone. Incumbents lost one. Turnout is high when the roads feel unsafe, and low otherwise.',
    effect: () => ({ culture: { participation: 4 }, actual: { corruption: -2 } }),
  },
  {
    id: 'remedy-recall',
    after: 3,
    deps: ['remedy'],
    when: (s) => c(s, 'remedy') === 'recall',
    title: 'The Recall Habit',
    text: () =>
      'There have been nine recall motions in twenty-five years, and one succeeded. Office-holders learn to read the Assembly’s mood, sometimes before they learn the facts.',
    effect: () => ({ actual: { stability: -4, corruption: -3 }, culture: { participation: 6 } }),
  },
  {
    id: 'remedy-review',
    after: 3,
    deps: ['remedy', 'court'],
    when: (s) => c(s, 'remedy') === 'review',
    title: 'Before the Bench',
    text: (s) =>
      s.inst.court === 'independent'
        ? 'Citizens bring dozens of cases a year. Most fail. Bringing one is now how people in the city say “I disagree”.'
        : 'Citizens bring cases to a court that is answerable to the government. Its reasons are published, and they always run one way.',
    effect: (s) => (s.inst.court === 'independent' ? { culture: { participation: 4 }, actual: { corruption: -3 } } : { actual: { stability: 2 } }),
  },
  {
    id: 'remedy-petition',
    after: 3,
    deps: ['remedy'],
    when: (s) => c(s, 'remedy') === 'petition',
    title: 'The Bronze Box',
    text: () =>
      'The petition box has been polished by twenty-five years of hands. Every petition receives a courteous reply. A handful have changed anything.',
    effect: () => ({ culture: { participation: -4 }, actual: { stability: 3 } }),
  },
]
