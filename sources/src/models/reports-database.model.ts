/** Where the reports are, and the key to read them: it can do nothing else. */
export interface ReportsDatabase {
  readonly account: string;
  readonly database: string;
  readonly key: string;
}
