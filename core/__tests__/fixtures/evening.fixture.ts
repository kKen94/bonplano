import type { Charge, ChargeRate } from '../../src/models/charge.model.ts';
import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import type { Bar, CityEvent, Dinner, Stay } from '../../src/models/place.model.ts';
import type { Position } from '../../src/models/position.model.ts';
import type { TimeSpan } from '../../src/models/time-span.model.ts';

/** One minute at 4.5 km/h is 75 metres of streets, so 57.7 in a straight line: a degree of latitude is 111,195. */
const DEGREES_IN_A_MINUTE = 75 / 1.3 / 111_195;

/** A place so many minutes on foot north of the middle of the city, or south of it when they are negative. */
export function away(minutes: number): Position {
  return { latitude: 45 + minutes * DEGREES_IN_A_MINUTE, longitude: 9 };
}

/** Minutes after midnight: "20:30" is 1230, and half past midnight is "24:30". */
export function at(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);

  return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function span(from: string, to: string): TimeSpan {
  return { from: at(from), to: at(to) };
}

const ANY_PLACE = { position: away(0), priceEstimated: false, charges: [] } as const;
const ALL_EVENING = [span('17:00', '27:00')];

/*
 * One evening for two, all in one square: 90 to sleep, 70 for dinner and 40 for a drink. It costs 200, split as an
 * evening with a restaurant usually is, so it loses no points: its score is 80 + 80 + 60.
 */

export function stay(id: string, changes: Partial<Stay> = {}): Stay {
  return { ...ANY_PLACE, type: 'stay', id, quality: 80, price: 90, kind: 'home', sleeps: 2, ...changes };
}

export function dinner(id: string, changes: Partial<Dinner> = {}): Dinner {
  return {
    ...ANY_PLACE,
    type: 'dinner',
    id,
    quality: 80,
    price: 35,
    kind: 'restaurant',
    cuisine: 'trattoria',
    open: ALL_EVENING,
    maybeClosed: false,
    ...changes,
  };
}

export function bar(id: string, changes: Partial<Bar> = {}): Bar {
  return {
    ...ANY_PLACE,
    type: 'bar',
    id,
    quality: 60,
    price: 20,
    categories: ['wine'],
    open: ALL_EVENING,
    maybeClosed: false,
    ...changes,
  };
}

/** A concert at ten, half an hour after a dinner at a restaurant. */
export function concert(id: string, changes: Partial<CityEvent> = {}): CityEvent {
  return {
    ...ANY_PLACE,
    type: 'event',
    id,
    quality: 60,
    price: 20,
    categories: ['concert'],
    time: span('22:00', '23:30'),
    endEstimated: false,
    ...changes,
  };
}

export function rate(changes: Partial<ChargeRate>): ChargeRate {
  return { upTo: null, fixed: 0, share: 0, atMost: null, ...changes };
}

export function charge(changes: Partial<Charge> = {}): Charge {
  return {
    name: 'tourist-tax',
    per: 'person',
    rates: [rate({ fixed: 3 })],
    mostNights: null,
    estimated: false,
    url: 'https://a-city.example/tax',
    date: '2026-12-01',
    ...changes,
  };
}

export function offer(changes: Partial<EveningOffer> = {}): EveningOffer {
  return {
    stays: [stay('stay')],
    dinners: [dinner('dinner')],
    bars: [bar('bar')],
    events: [],
    earliestDinner: at('19:00'),
    rideFare: { amount: 2.3, estimated: true, url: 'https://a-city.example/fares', date: '2026-12-01' },
    ...changes,
  };
}

export function request(changes: Partial<EveningRequest> = {}): EveningRequest {
  return {
    budget: 200,
    people: 2,
    start: at('20:00'),
    parts: ['stay', 'dinner', 'night-out'],
    stayKinds: [],
    dinnerKinds: [],
    eventCategories: [],
    barCategories: [],
    without: [],
    spendMore: false,
    ...changes,
  };
}
