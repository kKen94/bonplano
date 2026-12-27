import { IMBALANCE_WEIGHT, MAX_MINUTES_ON_FOOT, UNSPENT_TOLERANCE, WAITING, WALKING } from '../constants.ts';
import type { EveningPlan, EveningStop } from '../models/evening-plan.model.ts';
import type { Candidate, EveningPools, NightOut } from '../models/evening-pools.model.ts';
import type { Dinner, Stay } from '../models/place.model.ts';
import type { PlanCost } from '../models/plan-cost.model.ts';
import type { Way } from '../models/way.model.ts';
import { imbalance } from './balance.helper.ts';
import { kilometresOnFoot, minutesOnFoot } from './distance.helper.ts';
import { byRank } from './evening-pools.helper.ts';
import { fromCents, toCents } from './money.helper.ts';
import { placeCosts } from './place-cost.helper.ts';
import { minutesOfWaiting, schedule, type TimedStop } from './schedule.helper.ts';

/** One to the first stop, and one back. */
const MOST_RIDES = 2;

/** What a search has to respect, besides the choices it is given. */
export interface EveningTerms {
  readonly people: number;
  /** When dinner starts, or the evening if there is no dinner, in minutes after midnight. */
  readonly start: number;
  /** In cents, for everybody together. */
  readonly budget: number;
  /** What one person pays for one ride; null when nobody knows. */
  readonly rideFare: { readonly amount: number; readonly estimated: boolean } | null;
  /** How many points an evening loses for every hundredth of the budget left beyond UNSPENT_TOLERANCE. */
  readonly unspentWeight: number;
}

/** A dinner and a night out that fit in time, before anybody chooses where to sleep. */
interface Outing {
  readonly dinner: Candidate<Dinner | null>;
  readonly nightOut: Candidate<NightOut>;
  readonly stops: readonly TimedStop[];
  /** From the first stop to the last. */
  readonly kilometres: number;
  readonly waiting: number;
}

interface Evening extends Outing {
  readonly stay: Candidate<Stay | null>;
}

/** What an evening costs, with the way to its first stop and the way back. */
interface Bill {
  readonly there: Way | null;
  readonly back: Way | null;
  readonly rides: number;
  readonly rideCents: number;
  readonly cents: number;
  /** The longer one between the way there and the way back. */
  readonly kilometres: number;
}

/**
 * Finds the best evening there is within the budget.
 *
 * @param pools the choices for each part, the best first.
 * @param terms the budget, the time and the rest.
 * @param toBeat an evening worth this much, or less, is not wanted.
 * @returns the evening whose places are worth the most together, after what it loses by leaving money, by not being
 *   balanced, by long walks and by long waits; null when nothing fits.
 */
export function bestEvening(
  pools: EveningPools,
  terms: EveningTerms,
  toBeat = Number.NEGATIVE_INFINITY,
): EveningPlan | null {
  const best = search(pools, terms, {
    toBeat,
    worth: evening => {
      const bill = billOf(evening, terms);

      return bill.cents > terms.budget ? null : rankOf(evening) - pointsLost(evening, bill, terms);
    },
    leastLoss: cents => pointsForUnspent(cents + costOfRides(MOST_RIDES, terms), terms),
  });

  return best && toPlan(best, terms);
}

/** The least that an evening costs, in cents, or null when no evening fits in time at any price. */
export function leastCents(pools: EveningPools, terms: EveningTerms): number | null {
  const anyBudget = { ...terms, budget: Number.POSITIVE_INFINITY };
  const cheapestFirst = <Choice>(candidates: readonly Candidate<Choice>[]): Candidate<Choice>[] =>
    candidates.map(item => ({ ...item, rank: -item.cents })).sort(byRank);
  const cheapest = search(
    {
      stays: cheapestFirst(pools.stays),
      dinners: cheapestFirst(pools.dinners),
      nightsOut: cheapestFirst(pools.nightsOut),
    },
    anyBudget,
    { toBeat: Number.NEGATIVE_INFINITY, worth: evening => -billOf(evening, anyBudget).cents, leastLoss: () => 0 },
  );

  return cheapest && billOf(cheapest, anyBudget).cents;
}

/** What a search is after. */
interface Goal {
  readonly toBeat: number;
  /** What an evening is worth: never more than its ranks together less `leastLoss`. Null when it cannot be done. */
  readonly worth: (evening: Evening) => number | null;
  /** What any evening whose places cost so many cents, or less, loses for sure. */
  readonly leastLoss: (cents: number) => number;
}

interface Found {
  readonly evening: Evening;
  readonly value: number;
}

/**
 * Goes through the evenings, the most promising first, and skips those that cannot win: their ranks together are not
 * enough, even if they lost as little as possible.
 */
function search(
  { stays, dinners, nightsOut }: EveningPools,
  { budget, start }: EveningTerms,
  goal: Goal,
): Evening | null {
  const [topStay, topNight] = [stays[0]?.rank ?? 0, nightsOut[0]?.rank ?? 0];
  const [cheapestStay, dearestStay] = rangeOfCents(stays);
  const sureLoss = goal.leastLoss(rangeOfCents(dinners)[1] + rangeOfCents(nightsOut)[1] + dearestStay);
  let best: Found | null = null;
  let highest = goal.toBeat;

  for (const dinner of dinners) {
    if (dinner.rank + topNight + topStay - sureLoss <= highest) {
      break;
    }

    for (const nightOut of nightsOut) {
      const rank = dinner.rank + nightOut.rank + topStay;
      const cents = dinner.cents + nightOut.cents;

      if (rank - sureLoss <= highest) {
        break;
      }

      const canWin = cents + cheapestStay <= budget && rank - goal.leastLoss(cents + dearestStay) > highest;
      const outing = canWin ? outingOf(dinner, nightOut, start) : null;

      best = (outing && withBestStay(outing, stays, { ...goal, toBeat: highest }, sureLoss)) ?? best;
      highest = best?.value ?? highest;
    }
  }

  return best?.evening ?? null;
}

function withBestStay(
  outing: Outing,
  stays: EveningPools['stays'],
  { toBeat, worth }: Goal,
  sureLoss: number,
): Found | null {
  let best: Found | null = null;
  let highest = toBeat;

  for (const stay of stays) {
    if (outing.dinner.rank + outing.nightOut.rank + stay.rank - sureLoss <= highest) {
      break;
    }

    const evening = { ...outing, stay };
    const value = worth(evening);

    if (value !== null && value > highest) {
      best = { evening, value };
      highest = value;
    }
  }

  return best;
}

function rangeOfCents(candidates: readonly Candidate<unknown>[]): readonly [number, number] {
  let [least, most] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

  for (const { cents } of candidates) {
    least = Math.min(least, cents);
    most = Math.max(most, cents);
  }

  return [least, most];
}

function rankOf({ stay, dinner, nightOut }: Evening): number {
  return stay.rank + dinner.rank + nightOut.rank;
}

function outingOf(dinner: Candidate<Dinner | null>, nightOut: Candidate<NightOut>, start: number): Outing | null {
  const stops = schedule(dinner.choice, nightOut.choice, start);

  return (
    stops && {
      dinner,
      nightOut,
      stops,
      kilometres: stops.reduce((sum, stop, index) => {
        const previous = stops[index - 1];

        return previous === undefined ? sum : sum + kilometresBetween(previous, stop);
      }, 0),
      waiting: minutesOfWaiting(stops),
    }
  );
}

function billOf({ stay, dinner, nightOut, stops }: Evening, terms: EveningTerms): Bill {
  const kilometresThere = kilometresFrom(stay.choice, stops[0]);
  const kilometresBack = kilometresFrom(stay.choice, stops.at(-1));
  const [there, back] = [wayOf(kilometresThere), wayOf(kilometresBack)];
  const rides = Number(there?.ride ?? false) + Number(back?.ride ?? false);
  const rideCents = costOfRides(rides, terms);

  return {
    there,
    back,
    rides,
    rideCents,
    cents: stay.cents + dinner.cents + nightOut.cents + rideCents,
    // The way there and the way back are the same walk twice: only the longer one counts.
    kilometres: Math.max(kilometresThere ?? 0, kilometresBack ?? 0),
  };
}

function costOfRides(rides: number, { people, rideFare }: EveningTerms): number {
  return rides * people * toCents(rideFare?.amount ?? 0);
}

function pointsLost(evening: Evening, bill: Bill, terms: EveningTerms): number {
  const walking = Math.max(0, evening.kilometres + bill.kilometres - WALKING.free);

  return (
    IMBALANCE_WEIGHT * imbalanceOf(evening, bill) +
    pointsForUnspent(bill.cents, terms) +
    WALKING.weight * walking +
    WAITING.weight * evening.waiting
  );
}

function pointsForUnspent(cents: number, { budget, unspentWeight }: EveningTerms): number {
  return unspentWeight * 100 * Math.max(0, (budget - cents) / budget - UNSPENT_TOLERANCE);
}

function imbalanceOf({ stay, dinner, nightOut }: Evening, { rideCents }: Bill): number {
  const spent = {
    // Whoever sleeps far away pays for the rides too.
    stay: stay.choice && stay.cents + rideCents,
    dinner: dinner.choice && dinner.cents,
    nightOut: (nightOut.choice.event ?? nightOut.choice.bar) && nightOut.cents,
  };

  return imbalance(spent, dinner.choice?.kind ?? null);
}

function kilometresBetween({ place: from }: TimedStop, { place: to }: TimedStop): number {
  return kilometresOnFoot(from.position, to.position);
}

function kilometresFrom(stay: Stay | null, stop: TimedStop | undefined): number | null {
  return stay && stop ? kilometresOnFoot(stay.position, stop.place.position) : null;
}

function wayOf(kilometres: number | null): Way | null {
  if (kilometres === null) {
    return null;
  }

  const minutes = minutesOnFoot(kilometres);

  return { minutesOnFoot: minutes, ride: minutes > MAX_MINUTES_ON_FOOT };
}

function toPlan(evening: Evening, terms: EveningTerms): EveningPlan {
  const { stay, dinner, nightOut, stops } = evening;
  const bill = billOf(evening, terms);
  const { there, back, rides, rideCents, cents } = bill;
  const places: (Stay | EveningStop)[] = [...(stay.choice ? [stay.choice] : []), ...stops.map(({ place }) => place)];
  const costs: PlanCost[] = places.flatMap(place => placeCosts(place, terms.people));

  if (rides > 0 && terms.rideFare !== null) {
    costs.push({ name: 'rides', placeId: null, amount: fromCents(rideCents), estimated: terms.rideFare.estimated });
  }

  return {
    stay: stay.choice,
    stops: stops.map((stop, index) => {
      const previous = stops[index - 1];

      return { ...stop, way: previous === undefined ? there : wayOf(kilometresBetween(previous, stop)) };
    }),
    wayBack: back,
    costs,
    total: fromCents(cents),
    ridesNotIncluded: rides > 0 && terms.rideFare === null,
    balanced: imbalanceOf(evening, bill) === 0,
    score: stay.quality + dinner.quality + nightOut.quality - pointsLost(evening, bill, terms),
  };
}
