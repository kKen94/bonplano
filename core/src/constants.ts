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

/**
 * After how many years a voice, or a price, counts half. About half of the restaurants close within 4.5 years of opening
 * (https://arxiv.org/abs/1410.8603): what was written before then may well be about another place.
 */
export const EVIDENCE_HALF_LIFE = 4.5;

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
 * the people are about twice as many: three count as one site, seven as one and a half, fifteen as two. If each of them
 * counted as a site, two friends of an owner would be enough to take a restaurant that nobody writes about among the
 * first three of a city (ADR 0009).
 */
export const FIRST_GEM_REPORT = 0.5;

/**
 * The most that all the reports of a place count together: as much as two sites. The app cannot tell who sends them, so
 * with reports alone a place can go up, but it never looks certain.
 */
export const MAX_WEIGHT_OF_GEM_REPORTS = 2;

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
 * evening in two gave too much to the bed although a balanced one was there (ADR 0010).
 */
export const IMBALANCE_WEIGHT = 6;

/** How much of the budget can be left before a plan loses points: whoever types an amount wants it to be used. */
export const UNSPENT_TOLERANCE = 0.1;

/** How many points of quality a plan loses for every hundredth of the budget left beyond that. */
export const UNSPENT_WEIGHT = 1;

/** The same, for somebody who asks to spend more: the money now counts more than most differences between two places. */
export const UNSPENT_WEIGHT_TO_SPEND_MORE = 6;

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

/** The longest walk of a plan, in minutes. From the stay, and back to it, beyond this there is a ride. */
export const MAX_MINUTES_ON_FOOT = 30;

/** How many kilometres of walking are part of the evening, and what every other one costs, in points of quality. */
export const WALKING = { free: 1.5, weight: 10 } as const;

/** How many minutes of waiting between two stops nobody minds, and what every other one costs, in points of quality. */
export const WAITING = { free: 30, weight: 0.2 } as const;

/** What an event is worth beyond its quality, in points: it happens only that evening, and a bar is there every night. */
export const ONE_NIGHT_BONUS = 20;

/** What a second stop adds to the better one, in points of quality, when it is the best of its kind. */
export const SECOND_STOP_BONUS = 10;

/**
 * How many places are open, before anybody looks: three in four. On the open map of eleven cities, of the restaurants
 * whose hours are known, from 48 to 91 in a hundred are open for the whole of a dinner at eight, depending on the city
 * and on the day (ADR 0010).
 */
export const OPEN_BEFORE_ANY_HOURS = { open: 3, known: 4 } as const;

/** How many evenings the app proposes. */
export const PROPOSALS = 5;

/** What an evening loses for everything it has in common with each one already proposed, in points of quality. */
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
