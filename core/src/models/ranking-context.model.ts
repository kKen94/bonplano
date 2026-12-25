/** What is known about the question, and not about a single place. */
export interface RankingContext {
  /** The day of the question, as "2026-12-25": the core has no clock. */
  readonly today: string;
  /** The publishers, among those read for this city, that write for who visits it and not for who lives there. */
  readonly visitorGuides: readonly string[];
}
