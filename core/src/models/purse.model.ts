/** What there is to spend on a plan, and what it is worth. */
export interface Purse {
  /** What there is to spend, in cents: the budget, or less when it is far more than such a plan is worth there. */
  readonly purse: number;
  /** What a cent of the purse is worth, in points, when too much of it is left. */
  readonly centWorth: number;
}
