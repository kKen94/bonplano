interface DataOptions {
  /** For how many days what was read is still good. */
  readonly days: number;
  /** For how many days it will do, when nobody answers. Without this, the program stops. */
  readonly daysWhenBusy?: number;
  readonly question?: string;
  /** Tells a whole answer from a page that says that the server is busy, or from one that stopped halfway. */
  readonly isWhole?: (answer: Buffer) => boolean;
}

interface PageOptions extends Pick<DataOptions, 'days'> {
  /** Who has to publish it, when a page that has moved to the site of somebody else is not wanted. */
  readonly publisher?: string;
}

/** Whatever reads from the network, and remembers what it has read for some days. */
export interface Reader {
  readonly readData: (url: string, options: DataOptions) => Promise<Buffer>;
  readonly readPage: (url: string, options: PageOptions) => Promise<string | null>;
}

/** All that can be said of something to read. */
export interface ReadOptions extends DataOptions {
  /** How many seconds its site wants between a request and the next. */
  readonly delay?: number;
  /** Whether it can still be read, when it has moved to another address. */
  readonly mayMoveTo?: (url: string) => Promise<boolean>;
}
