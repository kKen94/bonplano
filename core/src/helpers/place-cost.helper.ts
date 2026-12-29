import type { Stay } from '../models/place.model.ts';
import type { PlanCost } from '../models/plan-cost.model.ts';
import type { TripPlace } from '../models/trip-plan.model.ts';
import { chargeCents } from './charge.helper.ts';
import { fromCents, toCents } from './money.helper.ts';

/**
 * Works out the bill of a place: its price first, then what is asked on top of it.
 *
 * @param place where they sleep, eat or go.
 * @param people how many they are.
 * @param nights how long they stay, for a place to sleep.
 */
export function placeCosts(place: Stay | TripPlace, people: number, nights = 1): PlanCost[] {
  const isStay = place.type === 'stay';
  // For a stay, the bill and its charges are for one night.
  const bill = toCents(place.price) * (isStay ? 1 : people);
  const times = isStay ? nights : 1;
  const charges = (place.charges ?? []).map(charge => ({
    name: charge.name,
    placeId: place.id,
    amount: fromCents(chargeCents(charge, bill, people) * Math.min(times, charge.mostNights ?? times)),
    estimated: charge.estimated,
  }));

  return [
    { name: 'price', placeId: place.id, amount: fromCents(bill * times), estimated: place.priceEstimated },
    ...charges.filter(({ amount }) => amount > 0),
  ];
}

export function totalCents(costs: readonly PlanCost[]): number {
  return costs.reduce((sum, { amount }) => sum + toCents(amount), 0);
}
