import type { CityFiles, PlanCost, PlannedDay, TripPlace, TripPlan } from 'core';
import { searchFor } from '@/helpers/search.helper';
import type { Question } from '@/models/question.model';
import type { Search } from '@/models/search.model';
import { EVERYTHING, ONE_EVENING, SATURDAY, away } from './city.fixture';
import { cityData, question } from './question.fixture';

/** What there is when a search is over. */
export function found(changes: Partial<Question>, files: CityFiles = EVERYTHING): Search {
  const last = [...searchFor(question(changes), cityData(files))].at(-1);

  if (last === undefined) {
    throw new Error('A search always says something.');
  }

  return last;
}

/** The best plan for a question. */
export function bestPlan(changes: Partial<Question> = {}, files: CityFiles = ONE_EVENING): TripPlan {
  const [best] = found(changes, files).plans;

  if (best === undefined) {
    throw new Error('There is nothing to propose.');
  }

  return best;
}

const ANY_PLACE = { position: away(0), quality: 80, price: 20, priceEstimated: false, charges: [] };
const OPEN = [{ from: 480, to: 1440 }];

type Kind<Type extends TripPlace['type']> = Extract<TripPlace, { readonly type: Type }>;

export function breakfast(changes: Partial<Kind<'breakfast'>> = {}): TripPlace {
  return { ...ANY_PLACE, type: 'breakfast', id: 'cafe', open: OPEN, maybeClosed: false, ...changes };
}

export function lunch(changes: Partial<Kind<'lunch'>> = {}): TripPlace {
  return {
    ...ANY_PLACE,
    type: 'lunch',
    id: 'pizzeria',
    kind: 'pizza',
    cuisine: 'italian',
    open: OPEN,
    maybeClosed: false,
    ...changes,
  };
}

export function dinner(changes: Partial<Kind<'dinner'>> = {}): TripPlace {
  const what = { kind: 'restaurant', cuisine: 'regional' } as const;

  return { ...ANY_PLACE, ...what, type: 'dinner', id: 'trattoria', open: OPEN, maybeClosed: false, ...changes };
}

export function visit(changes: Partial<Kind<'visit'>> = {}): TripPlace {
  const what = { categories: ['museum'], minutes: 90, passing: false };

  return { ...ANY_PLACE, ...what, type: 'visit', id: 'museum', open: OPEN, maybeClosed: false, ...changes };
}

export function bar(changes: Partial<Kind<'bar'>> = {}): TripPlace {
  return {
    ...ANY_PLACE,
    type: 'bar',
    id: 'cocktails',
    categories: ['cocktails'],
    open: OPEN,
    maybeClosed: false,
    ...changes,
  };
}

export function event(changes: Partial<Kind<'event'>> = {}): TripPlace {
  const time = { from: 1305, to: 1395 };

  return { ...ANY_PLACE, type: 'event', id: 'quartet', categories: ['concert'], time, endEstimated: true, ...changes };
}

/** A day with some places, one after the other, that cost nothing until the costs say it. */
export function plannedDay(places: readonly TripPlace[], changes: Partial<PlannedDay> = {}): PlannedDay {
  const stops = places.map(place => ({ part: 'evening' as const, place, from: 1200, to: 1290, way: null }));

  return { date: SATURDAY, stops, wayBack: null, missing: [], costs: [], total: 0, ...changes };
}

export function tripPlan(days: readonly PlannedDay[], changes: Partial<TripPlan> = {}): TripPlan {
  return { stay: null, stayCosts: [], days, total: 0, ridesNotIncluded: false, balanced: true, ...changes };
}

export function cost(placeId: string | null, amount: number, estimated = false): PlanCost {
  return { name: placeId === null ? 'rides' : 'price', placeId, amount, estimated };
}
