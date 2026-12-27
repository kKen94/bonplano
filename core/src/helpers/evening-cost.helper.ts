import type { Stay } from '../models/evening-place.model.ts';
import type { EveningStop, PlanCost } from '../models/evening-plan.model.ts';
import { chargeCents } from './charge.helper.ts';
import { fromCents, toCents } from './money.helper.ts';

/** The bill of a place for so many people: its price first, then what is asked on top of it. */
export function placeCosts(place: Stay | EveningStop, people: number): PlanCost[] {
  const bill = toCents(place.price) * (place.type === 'stay' ? 1 : people);
  const charges = place.charges.map(charge => ({
    name: charge.name,
    placeId: place.id,
    amount: fromCents(chargeCents(charge, bill, people)),
    estimated: charge.estimated,
  }));

  return [
    { name: 'price', placeId: place.id, amount: fromCents(bill), estimated: place.priceEstimated },
    ...charges.filter(({ amount }) => amount > 0),
  ];
}

export function totalCents(costs: readonly PlanCost[]): number {
  return costs.reduce((sum, { amount }) => sum + toCents(amount), 0);
}
