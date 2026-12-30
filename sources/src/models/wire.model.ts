/** Some bytes, and how far they have been read. */
export interface Wire {
  readonly bytes: Buffer;
  at: number;
}

/** Where something begins in some bytes, and where it has ended. */
export interface Span {
  readonly from: number;
  readonly to: number;
}
