import type { TripPlan } from 'core';
import type { AskedProps } from './asked-props.model';

export interface OtherProposalsProps extends AskedProps {
  readonly plans: readonly TripPlan[];
  /** Which one is on the page, from 1. */
  readonly number: number;
}
