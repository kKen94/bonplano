import type { ChargeName } from './charge.model.ts';

/** One line of the bill, for everybody together. */
export interface PlanCost {
  readonly name: 'price' | 'rides' | ChargeName;
  /** The place that asks for it. Null for the rides. */
  readonly placeId: string | null;
  readonly amount: number;
  readonly estimated: boolean;
}
