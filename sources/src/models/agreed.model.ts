/** A number on which many agree. */
export interface Agreed {
  readonly value: number;
  /** How many say it, or almost. */
  readonly said: number;
  /** How many say the number that comes after it, among the ones that are not almost the same. */
  readonly next: number;
}
