/** A price, and what may explain it. */
export interface FeaturedPrice {
  readonly price: number;
  readonly features: readonly string[];
}

/** What a usual price is, and how much each feature moves it, as logarithms. */
export interface PriceModel {
  readonly base: number;
  /** For each feature, in the order they are given: its effect, by its value. */
  readonly effects: readonly ReadonlyMap<string, number>[];
}
