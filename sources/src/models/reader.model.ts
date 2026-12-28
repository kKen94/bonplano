interface DataOptions {
  /** For how many days what was read is still good. */
  readonly days: number;
  readonly question?: string;
  /** Tells a whole answer from a page that says that the server is busy, or from one that stopped halfway. */
  readonly isWhole?: (answer: Buffer) => boolean;
}

/** Whatever reads from the network, and remembers what it has read for some days. */
export interface Reader {
  readonly readData: (url: string, options: DataOptions) => Promise<Buffer>;
  readonly readPage: (url: string, options: Pick<DataOptions, 'days'>) => Promise<string | null>;
}
