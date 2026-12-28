export interface DateFieldProps {
  /** The day that is picked, as "2026-12-27", or null until the app knows what day it is there. */
  readonly value: string | null;
  /** The first day that can be picked, and the last. */
  readonly first: string;
  readonly last: string;
  readonly onChange: (date: string) => void;
}
