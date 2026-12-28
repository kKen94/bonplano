import type { Purpose } from 'core';
import type { EventKind } from './models/agenda-event.model.ts';

/** Where the one in the middle of its kind is, from 0 to 100: something that nobody has judged is there too. */
export const USUAL_QUALITY = 50;

/** How many places of a kind must say what one spends there, before the others can be guessed from them. */
export const MIN_SPENDS_TO_GUESS = 5;

/**
 * The server of the map that the program asks. This one is open to any project, and the main one only to who works on the
 * map.
 *
 * @see https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
 */
export const MAP_SERVER = 'https://overpass.private.coffee/api/interpreter';

/**
 * What the question about a city declares that it needs, in seconds and in bytes. A server lets a question in only when
 * that fits in half of what it has left, so when it is busy the ones that need little come first. For Bologna it takes
 * from 10 to 16 seconds; a city several times larger may need more.
 *
 * @see https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
 */
export const CITY_NEEDS = '[timeout:60][maxsize:67108864]';

/** The same, for a question about a whole country: Italy takes a minute. */
export const COUNTRY_NEEDS = '[timeout:170][maxsize:67108864]';

/**
 * Asks for the borders of the countries, with their codes. Whatever has a code counts, whether or not it is a state: who
 * looks for Hong Kong or for Réunion does not think of China or of France.
 */
export const COUNTRIES_QUERY = `[out:csv(::type,::id,"ISO3166-1",::count;false)]${COUNTRY_NEEDS};area["ISO3166-1"];out;out count;`;

/** How the program presents itself to whoever it asks: it names nobody. */
export const USER_AGENT = 'trip-planner-prototype/0.1';

/** The server of the map wants to know whose program it is, and where to find who makes it. */
export const MAP_USER_AGENT = 'Bonplano (+https://github.com/kKen94/bonplano)';

/** The addresses of the tables of Inside Airbnb: one every three months for each area, and after a year it is gone. */
export const BEDS_TABLE =
  /https:\/\/data\.insideairbnb\.com\/(?<area>[^"\s]+)\/(?<date>\d{4}-\d{2}-\d{2})\/data\/listings\.csv\.gz/g;

/** The list of the cities and the towns of the world, beside the folders of the ones that are ready. */
export const WORLD_FILE = 'world.json';

/** The languages of the app: the cities of the world are looked for by the name they have in each. */
export const NAME_LANGUAGES = ['en', 'it'] as const;

/** What the licence of each source asks to write beside its data. */
export const MAP_ATTRIBUTION = {
  by: 'OpenStreetMap contributors',
  url: 'https://www.openstreetmap.org/copyright',
  licence: 'ODbL-1.0',
} as const;
export const BEDS_ATTRIBUTION = {
  by: 'Inside Airbnb',
  url: 'https://insideairbnb.com/get-the-data/',
  licence: 'CC-BY-4.0',
} as const;

/**
 * What a hidden gem can be, by the tags of the map: where people eat and drink, the shops that sell something to eat, and
 * what there is to see.
 */
export const GEM_TAGS = {
  amenity:
    'arts_centre|bar|biergarten|cafe|fast_food|food_court|ice_cream|library|marketplace|place_of_worship|pub|restaurant',
  shop: 'bakery|cheese|chocolate|coffee|confectionery|deli|pasta|pastry|wine',
  // Not the fountains and the statues: they do not fill half a day (SHORTEST_VISIT_MINUTES).
  tourism: 'attraction|gallery|museum|viewpoint',
  leisure: 'garden|park',
  // A tomb, a stone with a name and a small shrine are there too, by the hundred.
  historic: 'archaeological_site|building|castle|city_gate|citywalls|fort|manor|monastery|monument|palace|ruins|tower',
} as const;

/** How the map marks a place that is one of many with the same sign: none of them is proposed. */
export const CHAIN_TAGS = ['brand', 'brand:wikidata'] as const;

/** What the map calls a place where people eat or drink, beside the shops. */
export const EATERY = /^(bar|biergarten|cafe|fast_food|food_court|ice_cream|marketplace|pub|restaurant)$/;

/** Two places with the same name are one when they are this near. */
export const SAME_PLACE_KM = 0.05;

/** The street of a place that has no address is the one of the nearest that has it, if it is this near. */
export const SAME_STREET_KM = 0.15;

/**
 * What the map calls what people look for by kind, in our words. The first one that fits is the one: a museum in a
 * castle is a museum. What is not here has no kind, and is proposed only to who likes everything.
 */
export const CATEGORIES_ON_MAP: Readonly<
  Partial<Record<Purpose, readonly { readonly tag: string; readonly is: RegExp; readonly category: string }[]>>
> = {
  bar: [{ tag: 'amenity', is: /^(?:pub|biergarten)$/, category: 'beer' }],
  visit: [
    { tag: 'tourism', is: /^(?:museum|gallery)$/, category: 'museum' },
    { tag: 'tourism', is: /^viewpoint$/, category: 'view' },
    { tag: 'leisure', is: /^(?:park|garden)$/, category: 'park' },
    { tag: 'amenity', is: /^place_of_worship$/, category: 'church' },
    { tag: 'historic', is: /./, category: 'history' },
  ],
};

/**
 * How many gems can arrive for a city in one day before somebody has to look at them: more than that is a feast, or one
 * short program (ADR 0021).
 */
export const GEMS_IN_A_DAY = 20;

/** What the map calls the elements that a place can be, by the first letter of our ids. */
export const MAP_ELEMENTS = { n: 'node', w: 'way', r: 'relation' } as const;

/** How the map marks what is not there any more. */
export const GONE = /^(?:disused|abandoned|demolished|razed|was|closed)(?::|$)/;

/** The map says in two ways that a place cooks what people have always cooked there. */
export const LOCAL_CUISINE = { is: 'regional', also: 'local' } as const;

/** What a page can say of a place. */
export const OPINIONS = ['for', 'neutral', 'against'] as const;

/** What a bar is when nobody says what it is best at: people have a glass and something to eat, before dinner. */
export const USUAL_BAR = 'aperitivo';

/** How long people stay in a place to see when nobody says it, in minutes. */
export const USUAL_VISIT_MINUTES = 60;

/**
 * What takes less than this, in minutes, does not fill half a day: a fountain, a window on a canal. It is not listed,
 * until a plan knows how to pass by one on its way.
 */
export const SHORTEST_VISIT_MINUTES = 30;

/** The settings that say where the reports are, and with which key they are read: the job of every night has them. */
export const REPORTS_SETTINGS = {
  account: 'REPORTS_ACCOUNT',
  database: 'REPORTS_DATABASE',
  key: 'REPORTS_KEY',
} as const;

/** Where the database of the api can be asked. */
export const DATABASE_SERVER = 'https://api.cloudflare.com/client/v4/accounts';

/** How many reports come with each answer. */
export const REPORTS_PER_PAGE = 5000;

/**
 * Asks the reports that come after one, in the order they arrived. What somebody wrote in their own words stays in the
 * database: the page of a run is public, and so is what it leaves behind (ADR 0020).
 */
export const REPORTS_QUERY = `
  SELECT day, n, id, kind, city,
    CASE kind WHEN 'missing' THEN json_replace(about, '$.name', '…', '$.street', '…') ELSE about END AS about
  FROM reports
  WHERE (day, n) > (?1, CAST(?2 AS INTEGER))
  ORDER BY day, n
  LIMIT ${REPORTS_PER_PAGE}`;

/** The milliseconds of a day in Greenwich, where none is longer or shorter. */
export const DAY_MILLISECONDS = 86_400_000;

/** The kilometres of a degree along a meridian. */
export const KM_PER_DEGREE = 111.2;

/**
 * How the price of a usual night is found, from prices asked for different nights. A Monday from which the weeks are
 * counted; the stays longer than a week have discounts of their own; the largest groups and the longest stays are too
 * few to tell apart. `doubt` is how many prices it takes to believe an effect by half.
 */
export const PRICE_MODEL = {
  firstMonday: '2020-01-06',
  longestStay: 7,
  mostSleeps: 8,
  mostNights: 4,
  rounds: 12,
  doubt: 5,
} as const;

/**
 * What a bed needs to be proposed: at least ten reviews, the last one within a year, and a place for whoever stays three
 * nights. `doubt` is how many usual reviews are added to its own. Costing half as much as usual is worth `mostValue`
 * times as much, and costing even less is worth no more: it is more often a mistake than a bargain. Whoever asks more
 * than `mostPrice` times the usual does not want guests on those nights: in Bologna it is one in a hundred.
 */
export const GOOD_STAY = {
  reviews: 10,
  daysSinceReview: 365,
  minNights: 3,
  doubt: 10,
  mostValue: 2,
  mostPrice: 3,
} as const;

/**
 * What Airbnb calls the buildings where a room of one's own is not in the home of somebody else. For it a hotel is
 * often a "Private room" too, and only this tells them apart. The words are the same in every country.
 */
export const BUILDINGS = {
  guesthouse: /bed and breakfast|guesthouse|pension/i,
  hotel: /^room in |hotel|hostel|resort/i,
} as const;

/** How many beds a city keeps: the best of ten bands of price, for each kind and each size of group. */
export const STAYS_KEPT = {
  kinds: ['home', 'hotel', 'guesthouse', 'room'],
  bands: 10,
  perBand: 8,
  groups: [
    { from: 1, to: 2 },
    { from: 3, to: 4 },
    { from: 5, to: 6 },
    { from: 7, to: Infinity },
  ],
} as const;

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
  price: /€\s*(\d{1,3}(?:[.,]\d{1,2})?)|(?<![\d.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:€|euro\b)/gi,
  /** A ticket for less is a fee, and one for more is a dinner or a season. */
  prices: { from: 2, to: 150 },
  /** What says of whom a price is: "intero", and not "e". */
  word: /\p{Letter}{3}/u,
  /** Where what is said of a price ends. */
  nextPrice: /[|/;–(-]|\d|ridott/i,
  /** The words beside a price that not everybody can pay. */
  notForAll:
    /ridott|riduz|under|over|card|soci\b|abbonament|carnet|bambin|ragazz|student|convenz|grupp|spettacoli|aperitiv|sconto|scuol|disabil|tesser|minori|figli|accompagn|cena|caparra|prevendita di|d\.?d\.?p|commission|bonus|raccolt|libro/i,
  entities: { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', euro: '€' } as Readonly<
    Record<string, string>
  >,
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

/** How a robots.txt calls the programs that it does not name. */
export const ANY_ROBOT = '*';

/** What a server answers when it cannot now, and maybe it can later. Whoever says no in another way is not asked again. */
export const NOT_NOW = [408, 425, 429] as readonly number[];

/**
 * How a site is asked: at most once a second, and when it does not answer with longer pauses, the last one again and
 * again, until the time is over. When the server of the map is busy it refuses about three questions in four, and asks who
 * tries again to wait ten seconds.
 */
export const POLITENESS = { pausesInSeconds: [1, 10, 20, 30], minutesInAll: 15, patienceInSeconds: 180 } as const;

/**
 * For how many days what was read is still good. The open data are for half a day: last night's are old tonight, whatever
 * time it was. The pages of the events are hundreds, and they seldom change. The map of two weeks ago will do, when its
 * server does not answer: few places open or close in the meantime. After the `longest`, whatever it is, it is deleted.
 */
export const DAYS_KEPT = { data: 0.5, pages: 7, mapWhenBusy: 14, longest: 30 } as const;

/**
 * The least part of what a file had that the new one has to have. A night changes a few things in a hundred: when half of
 * them are gone, it is the source that broke, and not the city that emptied.
 */
export const LEAST_KEPT = 0.5;
