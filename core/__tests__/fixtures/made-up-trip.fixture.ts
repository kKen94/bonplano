import type { DayPart } from '../../src/models/day-part.model.ts';
import type { MealKind } from '../../src/models/place.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { at, bar, charge, concert, dinner, rate, span, stay } from './evening.fixture.ts';
import { aroundTheCity, numbersFrom } from './made-up-city.fixture.ts';
import { ALL_PARTS, breakfast, dayOffer, lunch, tripOffer, tripRequest, visit } from './trip.fixture.ts';

const MEAL_KINDS: readonly MealKind[] = ['restaurant', 'pizza', 'street-food'];
const CUISINES = ['trattoria', 'fish', 'asian'];
const CATEGORIES = ['museum', 'outdoors', 'market'];

interface Size {
  /** How many days, from the arrival to the departure. */
  readonly days: number;
  /** How many parts of each day they ask for, at most. */
  readonly parts: number;
  /** How many places there are for each part, at least and at most. */
  readonly places: readonly [number, number];
}

/** A city with places of any quality, price and hours, some too far to walk, and somebody who goes there. */
export function madeUpTrip(seed: number, { days, parts, places }: Size): { offer: TripOffer; request: TripRequest } {
  const next = numbersFrom(seed);
  const between = (least: number, most: number): number => least + Math.floor(next() * (most - least + 1));
  const oneOf = <Item>(items: readonly Item[]): Item => items[between(0, items.length - 1)] as Item;
  const many = <Place>(make: (index: number) => Place): Place[] =>
    Array.from({ length: between(...places) }, (_, index) => make(index));
  const some = (): { quality: number; position: ReturnType<typeof aroundTheCity> } => ({
    quality: between(0, 100),
    position: aroundTheCity(between),
  });
  const hours = (): DayOffer['bars'][number]['open'] =>
    oneOf([
      [span('7:00', '27:00')],
      [span('7:00', '27:00')],
      null,
      [span('8:00', '15:00'), span('19:30', '23:00')],
      [],
    ]);
  const city = {
    breakfasts: many(index => ({ ...breakfast(`breakfast-${index}`), ...some(), price: between(3, 9) })),
    visits: many(index => ({
      ...visit(`visit-${index}`),
      ...some(),
      price: oneOf([0, 0, 5, 12, 25]),
      categories: [oneOf(CATEGORIES)],
      minutes: oneOf([45, 90, 120]),
      passing: oneOf([true, false, false]),
    })),
    meals: many(index => ({
      id: `meal-${index}`,
      ...some(),
      price: between(5, 45),
      kind: oneOf(MEAL_KINDS),
      cuisine: oneOf(CUISINES),
    })),
    bars: many(index => ({ ...bar(`bar-${index}`), ...some(), price: between(4, 20) })),
  };
  const dates = Array.from({ length: days }, (_, index) => `2026-10-${10 + index}`);

  return {
    offer: tripOffer({
      stays: many(index => ({
        ...stay(`stay-${index}`),
        ...some(),
        price: between(40, 160),
        charges: [charge({ rates: [rate({ fixed: 2 })], mostNights: 1 })],
      })),
      days: dates.map(date =>
        dayOffer(date, {
          breakfasts: city.breakfasts.map(place => ({ ...place, open: hours() })),
          visits: city.visits.map(place => ({ ...place, open: hours() })),
          lunches: city.meals.map(place => lunch(place.id, { ...place, price: place.price * 0.8, open: hours() })),
          dinners: city.meals.map(place => dinner(place.id, { ...place, open: hours() })),
          bars: city.bars.map(place => ({ ...place, open: hours() })),
          events: many(index => {
            const from = at('10:00') + 15 * between(0, 52);

            return concert(`event-${date}-${index}`, {
              ...some(),
              price: between(0, 30),
              time: { from, to: from + oneOf([60, 90, 120]) },
              categories: [oneOf(CATEGORIES)],
            });
          }),
        }),
      ),
    }),
    request: tripRequest({
      budget: between(20, 120) * days + (days > 1 ? between(60, 150) * (days - 1) : 0),
      stay: days > 1,
      days: dates.map(date => ({ date, ...span('9:00', '26:00'), parts: pick(ALL_PARTS, parts, between) })),
    }),
  };
}

function pick(from: readonly DayPart[], most: number, between: (least: number, most: number) => number): DayPart[] {
  const left = [...from];

  return Array.from({ length: between(1, most) }, () => left.splice(between(0, left.length - 1), 1)).flat();
}
