import type { EventKind } from '../models/agenda-event.model.ts';

const ITALIAN_MONTHS = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
] as const;

const ITALIAN_WEEKDAYS = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'] as const;

/** How the page of an event of the agenda of Bologna is written. */
export const AGENDA_PAGE = {
  heading: /<h1\b[^>]*>(.*?)<\/h1>/is,
  /** What a heading says of what nobody can go to: "Latrelle // SOLD OUT", "ANNULLATO >> Human Nature". */
  off: /sold[ -]?out|esaurit|annullat|cancellat|rinviat|posticipat/i,
  /** What comes after the event: other events. */
  after: 'Potrebbe interessarti',
  titles: [
    'Condividi',
    'Categorie',
    'Tutte le date',
    'Info',
    'Collegamenti',
    'Fa parte di',
    'Dove',
  ] as readonly string[],
  sections: { labels: 'Categorie', series: 'Fa parte di', where: 'Dove' },
  months: ITALIAN_MONTHS as readonly string[],
  /** "26 novembre 2027, 20:00": with a comma, as in the list of the days, and not as somebody writes it in a text. */
  start: new RegExp(`(?<!\\d)(\\d{1,2}) (${ITALIAN_MONTHS.join('|')}) (20\\d\\d), (\\d{1,2}):(\\d\\d)`, 'g'),
  free: 'evento gratuito',
  paid: 'evento a pagamento',
  price: /(?:€|\beuro)\s*(\d{1,3}(?:[.,]\d{1,2})?)|(?<![\d.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:€|euro\b)/gi,
  /** A ticket for less is a fee, and one for more is a dinner or a season. */
  prices: { from: 2, to: 150 },
  /** What says of whom a price is: "intero", and not "e". */
  word: /\p{Letter}{3}/u,
  /** Where what is said of a price ends. */
  nextPrice: /[|/;–(-]|\d|ridott/i,
  /** In "3 € ridotto; gratis fino a 6 anni" the word is about the price before it, and in "5 € ridotto 3 €" about the next. */
  reducedAfter: /^\s*ridott\p{Letter}*\s*(?:[;,.)|/]|$)/iu,
  /** What a page says beside the price of something else than going in. */
  notEntry: /visit[ae] guidat|laborator|attivit|partecipant/i,
  /** "5 € + biglietto del museo", "oltre al biglietto di ingresso": there is one more ticket to pay. */
  onTop: /(?:\+|oltre al)\s+bigliett/i,
  /** The words beside a price that not everybody can pay. */
  notForAll:
    /ridott|riduz|under|over|card|\bgiovani\b|\bcarta (?:del|cultura|giovani|docente)|soci\b|abbonament|carnet|bambin|ragazz|student|convenz|grupp|spettacoli|aperitiv|sconto|scuol|disabil|tesser|minori|figli|accompagn|cena|caparra|prevendita di|d\.?d\.?p|commission|bonus|raccolt|libro/i,
} as const;

/**
 * How the theatres write, in the text of a page, on which days a show is on and when it starts. What is read has no
 * capital letters, no accents, and no dates in numbers.
 */
export const SHOW_TIMES = {
  weekdays: ITALIAN_WEEKDAYS as readonly string[],
  /** For a theatre, Saturday is a working day. */
  groups: { feriali: [1, 2, 3, 4, 5, 6], festivi: [0] } as Readonly<Record<string, readonly number[]>>,
  dateInNumbers: /(\d{1,2})\/(\d{1,2})\/(20\d\d)/g,
  /** "h 20:30" and "ore 20:30" are the same. */
  hourSign: /\bh\.? ?(?=\d)/g,
  /** "18 maggio 2027", "17 e martedi 18 maggio 2027", "15 aprile 2027 al 16 aprile 2027", "7 al 9 maggio 2027". */
  days: new RegExp(
    `(?:(\\d{1,2})(?: (${ITALIAN_MONTHS.join('|')}))?(?: 20\\d\\d)? (al?|e) (?:(?:${ITALIAN_WEEKDAYS.join('|')}) )?)?` +
      `(\\d{1,2}) (${ITALIAN_MONTHS.join('|')})(?: (20\\d\\d))?`,
    'g',
  ),
  /** "ore 21", "- feriali ore 21.00", "sabato 23 ore 16.00 e 21.00". */
  hours: new RegExp(
    `[ ,|–-]*(?:(feriali|festivi|${ITALIAN_WEEKDAYS.join('|')})(?: \\d{1,2})?[ ,|–-]*)?(?:alle )?` +
      'ore (\\d{1,2}(?:[.:]\\d\\d)?(?: (?:e|\\+) (?:ore )?\\d{1,2}[.:]\\d\\d)*)',
    'y',
  ),
  time: /(\d{1,2})(?:[.:](\d\d))?/g,
} as const;

/** How the agenda of Bologna sorts its events, in our words. */
export const AGENDA = {
  kinds: {
    spettacoli: 'theatre',
    musica: 'concert',
    mostre: 'exhibition',
    incontri: 'talk',
    'visite-guidate': 'guided-tour',
    laboratori: 'workshop',
    cinema: 'cinema',
  } as Readonly<Record<string, EventKind>>,
  /** How whatever takes people around a place announces it: the agenda files some of them under music or workshops. */
  guidedTour: /visit[ae] guidat/i,
  /** The labels of what is made for children. */
  forChildren: /^(?:0-6|6-10|under 16|burattini)$|ragazzi|famiglie|junior/i,
  /** An exhibition this close to a museum is inside it. */
  sameBuildingKm: 0.06,
  /** What parts a museum from its palace or its room: "Collezioni Comunali d'Arte - Palazzo d'Accursio". */
  venueParts: /\s*[,|]\s*|\s+[-–]\s+/,
  /** How many days ahead are listed: whoever plans a trip for the summer does it in winter. */
  daysAhead: 365,
  /** What starts within these days is what people go to now: its page is read again every night. */
  daysSoon: 7,
  /** One page can be broken for good. When more than these are, it is the whole site. */
  mostBroken: 5,
} as const;

/** What an event of the agenda can be more exactly. When two are as likely, the first one is. */
export const FINER_KINDS: Readonly<Partial<Record<EventKind, readonly (keyof typeof EVENT_WORDS)[]>>> = {
  concert: ['musical', 'jazz', 'classical', 'electronic'],
  theatre: ['musical', 'comedy', 'dance', 'jazz', 'classical'],
};

/**
 * The words that tell a kind of event, in Italian, and how many times a page has to say them: hardly anything but a
 * comedian is called "comico", while there is a piano in the life of every musician.
 */
export const EVENT_WORDS = {
  musical: { enough: 1, words: /\bmusical\b/gi },
  comedy: { enough: 1, words: /comic[oai]|cabaret|stand[- ]?up|risat|umoris|\bcomedy\b|satir/gi },
  jazz: { enough: 2, words: /\bjazz|\bblues\b|\bswing\b|\bgospel|\bbig band|\bbossa/gi },
  dance: { enough: 3, words: /\bdanza|\bballett|coreograf|\btango\b|flamenco/gi },
  electronic: { enough: 3, words: /\bdj\b|elettronic|techno|\bhouse music|\bclubbing|\brave\b/gi },
  classical: {
    enough: 3,
    words:
      /orchestra|sinfoni|filarmonic|quartett|quintett|\btrio d|pianofort|pianist|violin|violoncell|clavicembal|\borgan[oi]\b|soprano|tenore|bariton|\bcoro\b|corale|barocc|lirica|operett|\bopera (?:da camera|buffa|lirica|20\d\d)|cameristic|\bmessa\b|requiem|sonat[ae]|\bbach\b|beethoven|mozart|brahms|schubert|schumann|chopin|vivaldi|rossini|\bverdi\b|puccini|debussy|ravel|haydn|liszt|mahler/gi,
  },
} as const;

/** How long each kind of event usually lasts, in minutes: the agenda says only when it starts. */
export const EVENT_MINUTES: Readonly<Record<EventKind, number>> = {
  concert: 120,
  jazz: 120,
  classical: 120,
  electronic: 240,
  theatre: 100,
  comedy: 90,
  musical: 140,
  dance: 100,
  cinema: 120,
  talk: 75,
  'guided-tour': 75,
  workshop: 120,
  exhibition: 60,
  other: 90,
};
