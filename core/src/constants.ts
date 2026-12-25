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
