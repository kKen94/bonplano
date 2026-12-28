export interface FieldProps {
  readonly title: string;
  /** What to know before picking, beside the title. */
  readonly hint?: string;
  /** True when title and field stay on one line. */
  readonly inline?: boolean;
}
