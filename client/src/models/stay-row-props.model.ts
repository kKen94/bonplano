import type { TripPlan } from 'core';
import type { PlanInUse } from './plan-in-use.model';

export interface StayRowProps {
  readonly use: PlanInUse;
  readonly stay: NonNullable<TripPlan['stay']>;
  /** What it costs to everybody together for all the nights, in whole euros. */
  readonly amount: number;
}
