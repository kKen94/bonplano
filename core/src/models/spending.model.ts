/** What each part of an evening costs, in cents. Null for a part that is left out. */
export interface Spending {
  readonly stay: number | null;
  readonly dinner: number | null;
  readonly nightOut: number | null;
}
