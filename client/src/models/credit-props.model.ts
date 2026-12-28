import type { Attribution } from 'core';

export interface CreditProps {
  /** What it is: the places, the beds, the events. */
  readonly title: string;
  readonly attribution: Attribution;
}
