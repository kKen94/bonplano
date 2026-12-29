/** An amount of money that a page writes. */
export interface WrittenAmount {
  readonly amount: number;
  /** The higher one, when it is the lower of two: 30, in "from 25 to 30 euros". */
  readonly upTo: number | null;
}
