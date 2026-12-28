import type { TripPlan } from 'core';
import type { AskedProps } from './asked-props.model';
import type { Bigger, Earlier, Search } from './search.model';

export interface FoundProps extends AskedProps {
  /** What has been found for it. */
  readonly search: Search;
}

export interface OffersProps extends FoundProps {
  /** The first of the proposals. */
  readonly best: TripPlan;
}

export interface EarlierDinnerProps extends AskedProps {
  readonly earlier: Earlier;
}

export interface BiggerBudgetProps extends AskedProps {
  readonly bigger: Bigger;
}

export interface MoneyLeftProps extends AskedProps {
  readonly best: TripPlan;
}
