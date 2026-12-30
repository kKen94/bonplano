/** A file on the network that is read in pieces, because nobody could keep the whole of it. */
export interface RemoteFile {
  readonly url: string;
  readonly bytes: number;
  /** Reads from a byte to the one before another. */
  readonly read: (from: number, to: number) => Promise<Buffer>;
}
