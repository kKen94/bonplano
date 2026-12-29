/** A table of Eurostat, as it gives it to programs: only what is read here. */
export interface PriceTable {
  /** The price of each month that has one, by its number. */
  readonly value: Readonly<Record<string, number>>;
  readonly dimension: {
    /** The number of each month: "2026-11" is the 166th. */
    readonly time: { readonly category: { readonly index: Readonly<Record<string, number>> } };
  };
}
