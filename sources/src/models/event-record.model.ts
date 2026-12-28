/** An event as the table of the agenda has it. */
export interface EventRecord {
  readonly id: string;
  readonly title: string;
  readonly description: string | null;
  readonly url: string;
  readonly coordinate: { readonly lat: number; readonly lon: number } | null;
  readonly address: string | null;
  readonly categories_1: string | null;
  /** The first day, as "2026-12-27". */
  readonly start: string;
  /** The last day. Null when there is one alone. */
  readonly end: string | null;
}
