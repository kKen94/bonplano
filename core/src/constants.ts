import type { DayPart } from './models/day-part.model.ts';
import type { Purpose } from './models/purpose.model.ts';
import type { Report } from './models/report.model.ts';

/** The smallest budget the app takes, in whole units of the currency: with less nobody eats, not even street food. */
export const MIN_BUDGET = 10;

/** The largest budget: six digits still fit the field on the smallest phone. */
export const MAX_BUDGET = 999_999;

/**
 * How much one tap on − or + moves the budget, by the amount it starts from: small steps where ten euros change the
 * evening, larger ones where they do not.
 */
export const BUDGET_STEPS = [
  { below: 500, step: 10 },
  { below: 2000, step: 50 },
] as const;

/** The step of the amounts above all of BUDGET_STEPS. */
export const LARGEST_BUDGET_STEP = 250;

/** A comma or a dot followed by one or two digits at the end are cents: "1.200,50", but not "1.200". */
export const CENTS_AT_THE_END = /[.,]\d{1,2}$/;

/**
 * After how many years a voice, or a price, counts half. About half of the restaurants close within 4.5 years of opening
 * (https://arxiv.org/abs/1410.8603): what was written before then may well be about another place.
 */
export const EVIDENCE_HALF_LIFE = 4.5;

/** The milliseconds of a day in Greenwich, where none is longer or shorter. */
export const MS_PER_DAY = 86_400_000;

/** How long a year is, in milliseconds, with its share of the leap days. */
export const MS_PER_YEAR = 365.25 * MS_PER_DAY;

/** Before anybody speaks, about one place in ten is worth the trip: one against nine. */
export const ODDS_BEFORE_ANY_VOICE = 1 / 9;

/**
 * How many times one voice, recent and precise, multiplies the odds that a place is good; a voice against divides them by
 * the same. From one place in ten, one voice makes it one in four, two voices one in two, three voices three in four.
 */
export const ODDS_PER_VOICE = 3;

/** What praise is worth when it does not say what is good: "a nice place" is half of "the tagliatelle, worth the trip". */
export const GENERIC_PRAISE = 0.5;

/**
 * What the first person who reports a place counts, beside a site that recommends it. As much again is added every time
 * the people are about twice as many: three count two fifths of a site, seven three fifths. Most of the places of a city
 * have one site that speaks of them: with more, one owner with a phone would take theirs among the first (ADR 0021).
 */
export const FIRST_GEM_REPORT = 0.2;

/**
 * The most that all the reports of a place count together: as much as seven people. The app cannot tell who sends them,
 * and a thousand can be one short program.
 */
export const MAX_WEIGHT_OF_GEM_REPORTS = 0.6;

/** What somebody can go to a place for, in the order it is written everywhere. */
export const PURPOSES: readonly Purpose[] = ['breakfast', 'restaurant', 'pizza', 'street-food', 'bar', 'visit'];

/**
 * What can be in a report. Who sends one and who receives it check it in the same way: anybody can write to an address of
 * the network, and they can write anything.
 */
export const IN_A_REPORT = {
  id: /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,
  /** A city that the app knows, or a place in it. The ids of the map are written like this too. */
  known: /^[a-z0-9-]{1,80}$/,
  /** A city that the app does not know: the id of a point of the map. */
  onMap: /^n\d{1,15}$/,
  /** The last minute of the day after, for an evening that goes on. */
  latest: 2879,
} as const;

/** The longest name, or street, that somebody can write: the longest streets of a city are shorter. */
export const LONGEST_NAME = 80;

/** For how many days a place that somebody found closed is remembered: then it opened again, or the map knows better. */
export const DAYS_CLOSED = 30;

/**
 * For how many days each report is kept, and then it is deleted. A gem as long as people remember why they went there, a
 * city until somebody has prepared it, and the words that somebody wrote only as long as it takes to read them.
 */
export const REPORT_DAYS: Readonly<Record<Report['kind'], number>> = {
  gem: 730,
  missing: 90,
  closure: DAYS_CLOSED,
  city: 365,
};

/** The letters that are not one of the alphabet with an accent, and what people type when they do not have them. */
export const PLAIN_LETTERS: Readonly<Record<string, string>> = {
  æ: 'ae',
  ð: 'd',
  đ: 'd',
  ı: 'i',
  ł: 'l',
  ø: 'o',
  œ: 'oe',
  ß: 'ss',
  þ: 'th',
};

/** Where the api receives the reports, on the site itself. */
export const REPORTS_PATH = '/api/reports';

/** The most that a price can multiply or divide a score by: beyond that, a mistake in reading is likelier than a bargain. */
export const MAX_PRICE_RATIO = 2;

/** How many other places must sell the same thing before anybody can say what it usually costs. */
export const MIN_PRICES_TO_COMPARE = 5;

/** Prices more years apart than this are not compared: in between, they went up for everybody. */
export const MAX_YEARS_BETWEEN_PRICES = 1;

/** What is left of the score of a place that every guide for visitors names: it may be good, but it is not hidden. */
export const KNOWN_TO_ALL_VISITORS = 0.5;

/**
 * How much evidence makes a score certain. One voice counts 1 at most, so it takes two of them to be fairly sure, and
 * three to be sure.
 */
export const CERTAIN_ABOVE = { medium: 1, high: 2 } as const;

/** The parts that the money of an evening is split among. */
export const PARTS_WITH_A_SHARE = ['stay', 'dinner', 'nightOut'] as const;

/** What a part costs and is worth when it is left out. */
export const NO_CHOICE = { cents: 0, quality: 0, rank: 0 } as const;

/** What there is to choose from for whoever goes to sleep right after dinner. */
export const NO_NIGHT_OUT = [{ choice: { event: null, bar: null }, ...NO_CHOICE }] as const;

/**
 * How the money of an evening is usually split, by kind of dinner: whoever goes for a pizza does not sleep in a palace.
 * The parts that are left out give their share to the others.
 */
export const USUAL_SHARES = {
  restaurant: { stay: 0.45, dinner: 0.35, nightOut: 0.2 },
  pizza: { stay: 0.5, dinner: 0.2, nightOut: 0.3 },
  'street-food': { stay: 0.55, dinner: 0.1, nightOut: 0.35 },
} as const;

/** How far a part can go past its usual share, as a part of the total, before the evening is out of balance. */
export const SHARE_TOLERANCE = 0.1;

/**
 * How many points of quality a plan loses for every hundredth of its cost that is out of balance. With half of them, one
 * evening in two gave too much to the bed although a balanced one was there (ADR 0010). For whoever asks to spend more
 * the money left weighs more in an evening, so the balance does too: or the bed would take all of it (ADR 0016).
 */
export const IMBALANCE_WEIGHTS = { usually: 6, eveningToSpendMore: 24 } as const;

/** How much of the budget can be left before a plan loses points: whoever types an amount wants it to be used. */
export const UNSPENT_TOLERANCE = 0.1;

/**
 * How many points of quality a plan loses for the money left beyond that, for every hundredth of what such a plan
 * usually costs there. In an evening only the beds go on getting dearer: if the money counted as in a trip, the bed
 * would take too much of it (ADR 0012). For whoever asks to spend more, a dearer place wins even if it is a little worse.
 */
export const UNSPENT_WEIGHTS = { trip: 1, evening: 2 / 3, eveningToSpendMore: 3 } as const;

/** From which part of the budget left the app calls it some, and then a lot. Below UNSPENT_TOLERANCE it says nothing. */
export const LEFTOVER_FROM = { some: 0.2, much: 0.45 } as const;

/** How long a dinner lasts, in minutes. */
export const DINNER_MINUTES = { restaurant: 90, pizza: 75, 'street-food': 40 } as const;

/** How long a drink lasts, in minutes. It can be shorter, down to `least`, when something else is about to start. */
export const BAR_MINUTES = { least: 45, most: 75 } as const;

/** Kilometres in an hour, for somebody who walks through a city without hurrying. */
export const WALKING_SPEED = 4.5;

/** How much longer the streets are than the straight line between two points. */
export const STREET_DETOUR = 1.3;

export const EARTH_RADIUS_IN_KILOMETRES = 6371;

/** The longest walk of a plan, in minutes. From the stay, and back to it, beyond this there is a ride. */
export const MAX_MINUTES_ON_FOOT = 30;

/** One ride to the first stop of an evening, and one back. */
export const MOST_RIDES_IN_AN_EVENING = 2;

/** How many kilometres of walking are part of the evening, and what every other one costs, in points of quality. */
export const WALKING = { free: 1.5, weight: 10 } as const;

/** How many minutes of waiting between two stops nobody minds, and what every other one costs, in points of quality. */
export const WAITING = { free: 30, weight: 0.2 } as const;

/**
 * What an event is worth beyond its quality, in points: it happens only that day, and a bar is there every night. The
 * same goes for a market or an exhibition.
 */
export const PASSING_BONUS = 20;

/** What a second stop adds to the better one, in points of quality, when it is the best of its kind. */
export const SECOND_STOP_BONUS = 10;

/**
 * How many places are open, before anybody looks: three in four. On the open map of eleven cities, of the restaurants
 * whose hours are known, from 48 to 91 in a hundred are open for the whole of a dinner at eight, depending on the city
 * and on the day (ADR 0010).
 */
export const OPEN_BEFORE_ANY_HOURS = { open: 3, known: 4 } as const;

/**
 * How many places of a kind have to be open at a time, for one whose hours nobody knows to be proposed: three in ten. At
 * eight in the evening there are always more. At eleven there are not, and it would nearly surely be closed (ADR 0017).
 */
export const LEAST_CHANCE_OF_BEING_OPEN = 0.3;

/**
 * How many of the places that are open on a day of the week are open then when it is a public holiday: three in four. On
 * the open map of eleven cities, of the restaurants that say what they do on holidays, 72 in a hundred are open for the
 * whole of a dinner at eight, and 87 on a Wednesday. Only one in twenty says it (ADR 0017).
 */
export const OPEN_ON_A_HOLIDAY = 0.75;

/** How many plans the app proposes. */
export const PROPOSALS = 5;

/** What a plan loses for everything it has in common with each one already proposed, in points of quality. */
export const LIKENESS_WEIGHT = 25;

/** How much the budget goes up at each try, in hundredths, and the most the app suggests to add. */
export const BIGGER_BUDGET = { step: 5, most: 30 } as const;

/** By how many minutes the app may suggest to bring dinner forward, to catch an event. */
export const EARLIER_DINNER = [15, 30, 45, 60] as const;

/** How good an event has to be to suggest an earlier dinner to somebody who has not said what they like. */
export const EVENT_WORTH_MOVING_DINNER = 50;

/** How many points of quality an evening can lose to catch an event. */
export const POINTS_FOR_AN_EVENT = 10;

/** How many places the app offers instead of one that is not liked. */
export const SWAPS = 6;

/** The parts of a day, in the order they come. */
export const DAY_PARTS: readonly DayPart[] = ['breakfast', 'morning', 'lunch', 'afternoon', 'dinner', 'evening'];

export const MEALS: readonly DayPart[] = ['breakfast', 'lunch', 'dinner'];

/** The parts that are filled from the same places, so that what comes back in one is noticed in the other. */
export const FAMILY_OF_PART = {
  breakfast: 'breakfast',
  morning: 'visit',
  lunch: 'meal',
  afternoon: 'visit',
  dinner: 'meal',
  evening: 'evening',
} as const;

/** What a city offers on a day that nobody has a list for. */
export const NOTHING_ON_OFFER = { breakfasts: [], visits: [], lunches: [], dinners: [], bars: [], events: [] } as const;

/** The parts of an evening, which the points for the money were chosen for: a stay, a dinner and a night out. */
export const PARTS_OF_AN_EVENING = 3;

/** How the money of a whole day is usually split among its parts. The stay takes its share first (USUAL_SHARES). */
export const USUAL_SHARES_OF_A_DAY = {
  breakfast: 0.05,
  morning: 0.1,
  lunch: 0.2,
  afternoon: 0.1,
  dinner: 0.35,
  evening: 0.2,
} as const;

/** How long breakfast lasts, in minutes. */
export const BREAKFAST_MINUTES = 45;

/** How long a lunch lasts, in minutes: less than a dinner, because the day goes on. */
export const LUNCH_MINUTES = { restaurant: 75, pizza: 60, 'street-food': 40 } as const;

/**
 * What a trip loses when a part it needs stays free, such as a meal, in points of quality: so much that it happens only
 * when nothing is open, or near enough, and never to save money. It has to stay far above BACK_AGAIN.
 */
export const NEEDED_POINTS = 10_000;

/** What something to do in a part of the day is worth beyond its quality, beside nothing at all. */
export const SOMETHING_TO_DO = 50;

/** How many points more a meal is worth when they sit down for it, by meal: street food will do better at lunch. */
export const TABLE_POINTS = { lunch: 20, dinner: 40 } as const;

/** How many kilometres between two stops of a day nobody minds, and what every other one costs, in points of quality. */
export const WALKING_BETWEEN_STOPS = { free: 0.75, weight: 10 } as const;

/** The same for the way from the stay and for the way back: half, because every day has both. */
export const WALKING_FROM_STAY = { free: 0.75, weight: 5 } as const;

/** The way from the stay, or back to it, of somebody who does not sleep there. */
export const NO_LEG = { minutesOnFoot: 0, ride: false, minutes: 0, loss: 0 } as const;

/** A place at least as good as half of its kind is worth being near. */
export const WORTH_BEING_NEAR = 50;

/** What a trip loses when a style comes back too often, such as a cuisine or a kind of museum, in points of quality. */
export const REPEATED_WEIGHT = 25;

/**
 * What a trip loses when they go back to a place, in points of quality, for each time they have already been there: more
 * than any other place can be worse by, so that it happens only where there is no other, as in a village (ADR 0018).
 */
export const BACK_AGAIN = 1000;

/** Two visits at most this far apart, in kilometres on foot, are the same place seen twice: a church and its tower. */
export const SAME_SPOT = 0.13;

/** The events that take people around a place, which has then been visited too. */
export const GUIDED_TOUR = 'guided-tour';

/** How long a ride takes: the minutes to wait for it, and the kilometres in an hour with all its stops. */
export const RIDE = { waiting: 10, speed: 15 } as const;

/** The times of a day are given by this many minutes: nobody is anywhere at 10:07. */
export const MINUTES_TO_ROUND = 5;

/**
 * What a place loses for every trip it was already proposed in, in points of quality. Where they eat it is more: with
 * little money the cheapest place of a city would be in every trip. After four trips it is still less than BACK_AGAIN.
 */
export const SEEN_BEFORE = { meal: 200, other: 100 } as const;

/**
 * How much of a trip has to be new to propose it after the others, among all its places and among the ones where they eat.
 * In a village it soon is not.
 */
export const NEW_ENOUGH = 0.25;

/** A trip is still on one level when no more than this part of its money goes beyond the usual shares. */
export const BALANCED_WITHIN = 0.05;

/**
 * How far it is worth spending on a plan, in times what such a plan usually costs there. In Bologna the places are
 * dearer up to here and nearly as good; beyond, they are dearer and worse (ADR 0011 for a trip, 0012 for an evening).
 * So the rest is left, and the app says so; `more` is for whoever would rather spend it.
 */
export const WORTH_SPENDING = { usually: 1.5, more: 3 } as const;

/** How many beginnings of a day are kept while the rest of it is looked for. */
export const BEGINNINGS_KEPT = 8;

/**
 * How many points a place has to gain in another part of the day before the day is put together again without it where
 * it is. With less, the search takes much longer and the trips are hardly better.
 */
export const WORTH_ANOTHER_LOOK = 40;

/** How many times the price of money is halved between one that is too low and one that is high enough. */
export const PRICE_HALVINGS = 5;

/** How many times the price of money goes up, four times each, before only the cheapest trip is left to try. */
export const PRICE_RISES = 5;

/** The price of money at which nothing but saving matters, in times what a cent is worth. */
export const SAVING_ONLY = 1e6;

/** How many times a trip is gone through again, one part at a time: it is as good as it gets well before. */
export const ROUNDS_OF_IMPROVEMENT = 8;

/** How many other stays are tried for a trip whose days are settled. */
export const OTHER_STAYS_TO_TRY = 10;

/** Less than this is not better: sums of numbers with decimals are never exact. */
export const LEAST_GAIN = 1e-6;

/** When an evening's events start, in minutes after midnight: from five in the afternoon on. */
export const EVENING_EVENTS_FROM = 1020;

/** The minutes of a day: what ends after midnight has more of them. */
export const DAY_MINUTES = 1440;

/** As opening hours write them, from Sunday on, like the days of a Date. */
export const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

/** As opening hours write them. */
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** How opening hours say that a place never closes. */
export const ALWAYS_OPEN = '24/7';

/** How opening hours say that a place is closed. */
export const CLOSED = ['off', 'closed'] as const;

const MONTH = `(?:${MONTHS.join('|')})`;
const WEEKDAY = `(?:${WEEKDAYS.join('|')})`;
/** "Oct-Mar", "Dec 24" and "Dec 24-26", or "2026 Dec 24-28" and "2026 Dec 25-2027 Jan 07". */
const DATES = `(?:${MONTH}(?: \\d+)?(?:-(?:${MONTH}(?: \\d+)?|\\d+))?|\\d{4} ${MONTH} \\d+(?:-(?:\\d{4} ${MONTH} \\d+|\\d+))?)`;
const DAYS = `(?:PH|${WEEKDAY}(?:-${WEEKDAY})?)`;
const HOURS = '\\d{1,2}:\\d{2}-\\d{1,2}:\\d{2}';

/** What opening hours look like, as far as the app reads them. */
export const OPENING_PATTERNS = {
  /** Dates, days and hours, each a list. Only the hours are always there. */
  rule: new RegExp(
    `^(?:(?<dates>${DATES}(?:, ?${DATES})*):? )?(?:(?<days>${DAYS}(?:, ?${DAYS})*) )?` +
      `(?<hours>${HOURS}(?:, ?${HOURS})*|${CLOSED.join('|')})$`,
  ),
  /** The comma between the hours of some days and the next days. */
  nextRule: /(:\d{2}),(?= ?[A-Z])/g,
} as const;
