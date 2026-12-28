import type { TripPlan } from 'core';
import type { Href } from 'expo-router';
import type { CityData } from './city-data.model';

export interface PlanCardProps {
  readonly plan: TripPlan;
  readonly data: CityData;
  /** The page of the plan. */
  readonly href: Href;
  /** True for the one that the app would pick. */
  readonly best: boolean;
}
