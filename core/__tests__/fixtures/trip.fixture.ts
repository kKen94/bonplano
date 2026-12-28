import type { DayPart } from '../../src/models/day-part.model.ts';
import type { Breakfast, Lunch, Visit } from '../../src/models/place.model.ts';
import type { DayChoice } from '../../src/models/trip-choices.model.ts';
import type { DayDraft } from '../../src/models/trip-draft.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlace } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { at, away, bar, dinner, span, stay } from './evening.fixture.ts';

const ANY_PLACE = { position: away(0), quality: 80, priceEstimated: false, charges: [] } as const;
const ALL_DAY = [span('7:00', '27:00')];

export const ALL_PARTS: readonly DayPart[] = ['breakfast', 'morning', 'lunch', 'afternoon', 'dinner', 'evening'];

export function breakfast(id: string, changes: Partial<Breakfast> = {}): Breakfast {
  return { ...ANY_PLACE, type: 'breakfast', id, price: 5, open: ALL_DAY, maybeClosed: false, ...changes };
}

/** An hour and a half in a museum. */
export function visit(id: string, changes: Partial<Visit> = {}): Visit {
  return {
    ...ANY_PLACE,
    type: 'visit',
    id,
    price: 10,
    categories: ['museum'],
    minutes: 90,
    passing: false,
    open: ALL_DAY,
    maybeClosed: false,
    ...changes,
  };
}

export function lunch(id: string, changes: Partial<Lunch> = {}): Lunch {
  return {
    ...ANY_PLACE,
    type: 'lunch',
    id,
    price: 20,
    kind: 'restaurant',
    cuisine: 'trattoria',
    open: ALL_DAY,
    maybeClosed: false,
    ...changes,
  };
}

export function dayOffer(date: string, changes: Partial<DayOffer> = {}): DayOffer {
  return {
    date,
    breakfasts: [breakfast('breakfast')],
    visits: [visit('museum'), visit('garden', { categories: ['outdoors'], position: away(10) })],
    lunches: [lunch('lunch')],
    dinners: [dinner('dinner')],
    bars: [bar('bar')],
    events: [],
    ...changes,
  };
}

export function tripOffer(changes: Partial<TripOffer> = {}): TripOffer {
  return {
    stays: [stay('stay')],
    days: [dayOffer('2026-10-10'), dayOffer('2026-10-11')],
    times: {
      breakfast: { earliest: at('8:00'), usual: at('9:00'), latest: at('10:30') },
      morning: { earliest: at('9:30'), usual: at('10:00'), latest: at('12:00') },
      lunch: { earliest: at('12:30'), usual: at('13:00'), latest: at('14:30') },
      afternoon: { earliest: at('14:30'), usual: at('15:30'), latest: at('17:30') },
      dinner: { earliest: at('19:00'), usual: at('20:00'), latest: at('21:30') },
      evening: { earliest: at('20:00'), usual: at('21:30'), latest: at('23:30') },
    },
    rideFare: { amount: 2.3, estimated: true, url: 'https://a-city.example/fares', date: '2026-12-01' },
    ...changes,
  };
}

export function tripRequest(changes: Partial<TripRequest> = {}): TripRequest {
  return {
    budget: 500,
    people: 2,
    days: [{ date: '2026-10-10', ...span('9:00', '26:00'), parts: ALL_PARTS }],
    stay: false,
    stayKinds: [],
    dinnerAt: null,
    lunchKinds: [],
    dinnerKinds: [],
    visitCategories: [],
    eventCategories: [],
    barCategories: [],
    without: [],
    spendMore: false,
    ...changes,
  };
}

/** What a place is for a part of a day, when only some of it matters: it is free, takes an hour and looks like nothing. */
export function choice(part: DayPart, place: TripPlace, changes: Partial<DayChoice> = {}): DayChoice {
  return { part, place, cents: 0, quality: place.quality, base: 0, minutes: 60, styles: [], ...changes };
}

/** A day of which only the choices matter, and not when they are. */
export function draftOf(...choices: readonly DayChoice[]): DayDraft {
  return { stops: choices.map(one => ({ choice: one, from: 0, to: 0 })), points: 0, rides: 0, cents: 0 };
}
