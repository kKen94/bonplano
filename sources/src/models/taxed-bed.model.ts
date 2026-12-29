/** What a bed asks for one person and one night, when its site has added the taxes. */
export interface TaxedBed {
  /** Without the taxes. */
  readonly price: number;
  readonly taxes: number;
  /** The taxes as a part of the price: 0.125 is an eighth. */
  readonly share: number;
}
