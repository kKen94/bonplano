/** A report as the database of the api has it (api/migrations). */
export interface ReportRow {
  readonly day: string;
  readonly n: number;
  readonly id: string;
  readonly kind: string;
  readonly city: string;
  /** The rest of it, in JSON. */
  readonly about: string;
}
