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
