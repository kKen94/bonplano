/** What a site answered to who asked the price of some nights, as Inside Airbnb keeps it: only what is read here. */
export interface PriceQuote {
  readonly quote?: {
    /** For all the nights together, as "42.00". Missing when the site adds none. */
    readonly taxes?: string | null;
  };
}
