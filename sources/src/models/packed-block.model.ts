/** A block of the map as it is in the file. */
export interface PackedBlock {
  /** What it holds: data, or what the file says of itself. */
  readonly type: string;
  readonly data: Buffer;
  /** Where the next one begins, in the bytes it was found in. */
  readonly to: number;
}
