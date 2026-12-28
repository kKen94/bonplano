import type { PlannedDay } from 'core';
import type { Section } from './question.model';

/** What the money of a plan goes to. */
export type Spending = Section | 'rides';

export interface BillLine {
  /** Which day, from 0, or null for the stay. */
  readonly day: number | null;
  readonly section: Spending;
  readonly amount: number;
}

/** What a plan costs to everybody together, in whole amounts that add up. */
export interface PlanBill {
  readonly total: number;
  /** How much of it nobody publishes: it is what such places usually cost. */
  readonly estimated: number;
  /** For each day, all of it and each of its stops, in their order. */
  readonly days: readonly {
    readonly planned: PlannedDay;
    readonly total: number;
    readonly stops: readonly number[];
  }[];
  /** Where the money goes. The part for sleeping is the stay, for all the nights. */
  readonly spent: Readonly<Record<Spending, number>>;
}
