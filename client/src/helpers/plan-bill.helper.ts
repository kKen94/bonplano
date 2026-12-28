import type { PlanCost, TripPlan } from 'core';
import { PLACE_LOOKS } from '@/constants/places';
import type { BillLine, PlanBill } from '@/models/plan-bill.model';

function sum(amounts: readonly { readonly amount: number }[]): number {
  return amounts.reduce((total, { amount }) => total + amount, 0);
}

function costOf(costs: readonly PlanCost[], placeId: string | null): number {
  return sum(costs.filter(cost => cost.placeId === placeId));
}

/** Rounds some amounts so that they add up to their total, rounded: the ones that lose the most get one more. */
export function roundTogether<Line extends { readonly amount: number }>(lines: readonly Line[]): Line[] {
  const lost = lines.map(({ amount }, index) => ({ index, amount: amount % 1 }));
  const luckyOnes = [...lost]
    .sort((one, other) => other.amount - one.amount)
    .slice(0, Math.round(sum(lost)))
    .map(({ index }) => index);

  return lines.map((line, index) => ({
    ...line,
    amount: Math.floor(line.amount) + Number(luckyOnes.includes(index)),
  }));
}

/** Works out what a page says of the money of a plan, so that no two of its numbers disagree by one euro. */
export function billOf({ days, stayCosts }: TripPlan): PlanBill {
  const lines = roundTogether<BillLine>([
    { day: null, section: 'sleep', amount: sum(stayCosts) },
    ...days.flatMap(({ costs, stops }, day): BillLine[] => [
      ...stops.map(({ place }) => ({ day, section: PLACE_LOOKS[place.type].section, amount: costOf(costs, place.id) })),
      { day, section: 'rides', amount: costOf(costs, null) },
    ]),
  ]);
  const spentOn = (section: BillLine['section']): number => sum(lines.filter(line => line.section === section));
  const costs = [...stayCosts, ...days.flatMap(day => day.costs)];

  return {
    total: sum(lines),
    estimated: Math.round(sum(costs.filter(({ estimated }) => estimated))),
    days: days.map((planned, day) => {
      const ofTheDay = lines.filter(line => line.day === day);

      return {
        planned,
        total: sum(ofTheDay),
        stops: ofTheDay.filter(({ section }) => section !== 'rides').map(({ amount }) => amount),
      };
    }),
    spent: { eat: spentOn('eat'), sleep: spentOn('sleep'), fun: spentOn('fun'), rides: spentOn('rides') },
  };
}
