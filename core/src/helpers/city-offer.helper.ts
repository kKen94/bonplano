import { EVENING_EVENTS_FROM } from '../constants.ts';
import type { CityFiles } from '../models/city-files.model.ts';
import type { City } from '../models/city.model.ts';
import type { DayHours } from '../models/day-hours.model.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { ListedEvent, ListedExhibition } from '../models/listed-event.model.ts';
import type { ListedHours, ListedPlace, ListedPrice, PlaceUse } from '../models/listed-place.model.ts';
import type { ListedStay } from '../models/listed-stay.model.ts';
import type { Bar, Breakfast, CityEvent, Dinner, Lunch, Stay, Visit } from '../models/place.model.ts';
import type { DayOffer, TripOffer } from '../models/trip-offer.model.ts';
import { isHoliday, openOn, readOpeningHours } from './opening-hours.helper.ts';

/**
 * Takes from the files of a city what it offers on one evening.
 *
 * @param files everything that is known about the city.
 * @param date the day, as "2026-12-27".
 */
export function eveningOffer(files: CityFiles, date: string): EveningOffer {
  const { bars, dinners, events } = dayOffer(files, date);
  const { rideFare, times } = files.city;

  return {
    stays: staysFor(files, 1),
    dinners,
    bars,
    events: events.filter(({ time }) => time.from >= EVENING_EVENTS_FROM),
    earliestDinner: times.dinner.earliest,
    rideFare,
  };
}

/**
 * Takes from the files of a city what it offers to somebody who is there for some days.
 *
 * @param files everything that is known about the city.
 * @param dates all the days of the trip in their order, each as "2026-12-27".
 */
export function tripOffer(files: CityFiles, dates: readonly string[]): TripOffer {
  const { rideFare, times } = files.city;

  return {
    stays: staysFor(files, dates.length - 1),
    days: dates.map(date => dayOffer(files, date)),
    times,
    rideFare,
  };
}

function dayOffer({ city, events, exhibitions, places }: CityFiles, date: string): DayOffer {
  const uses = places.flatMap(place =>
    place.uses.flatMap(use => toPlaces(place, use, hoursOn(place.hours, date, city))),
  );
  const passing = exhibitions
    .filter(({ from, to }) => from <= date && date <= to)
    .map(exhibition => toPassingVisit(exhibition, hoursOn(exhibition.hours, date, city)));

  return {
    date,
    breakfasts: uses.filter(use => use.type === 'breakfast'),
    visits: [...uses.filter(use => use.type === 'visit'), ...passing],
    lunches: uses.filter(use => use.type === 'lunch'),
    dinners: uses.filter(use => use.type === 'dinner'),
    bars: uses.filter(use => use.type === 'bar'),
    events: events.flatMap(event => toEvents(event, date)),
  };
}

function hoursOn(hours: ListedHours | null, date: string, { holidays }: City): DayHours {
  const rules = hours && readOpeningHours(hours.text);

  return rules ? openOn(rules, date, holidays.dates) : { open: null, maybeClosed: isHoliday(date, holidays.dates) };
}

function toPlaces(
  { id, position }: ListedPlace,
  use: PlaceUse,
  hours: DayHours,
): readonly (Breakfast | Lunch | Dinner | Bar | Visit)[] {
  const place = { id, position, quality: use.quality, ...hours };

  switch (use.type) {
    case 'breakfast':
      return [{ ...place, ...priced(use.price), type: 'breakfast' }];
    case 'bar':
      return [{ ...place, ...priced(use.price), type: 'bar', categories: use.categories }];
    case 'visit':
      return [
        {
          ...place,
          ...priced(use.price),
          type: 'visit',
          categories: use.categories,
          minutes: use.minutes,
          passing: false,
        },
      ];
    case 'meal': {
      const meal = { ...place, kind: use.kind, cuisine: use.cuisine };
      const lunch: Lunch = { ...meal, ...priced(use.lunch), type: 'lunch' };

      return use.dinner === null ? [lunch] : [lunch, { ...meal, ...priced(use.dinner), type: 'dinner' }];
    }
  }
}

function toPassingVisit(
  { categories, id, minutes, position, price, quality }: ListedExhibition,
  hours: DayHours,
): Visit {
  return { type: 'visit', id, position, quality, ...priced(price), ...hours, categories, minutes, passing: true };
}

/** An event that takes place twice in one day is two events: one can go to either. */
function toEvents(
  { categories, endEstimated, id, position, price, quality, times }: ListedEvent,
  date: string,
): readonly CityEvent[] {
  return times
    .filter(time => time.date === date)
    .map(({ from, to }) => {
      return { type: 'event', id, position, quality, ...priced(price), categories, time: { from, to }, endEstimated };
    });
}

function staysFor({ stayCharges, stays }: CityFiles, nights: number): readonly Stay[] {
  return stays.filter(({ minNights }) => minNights <= nights).map(stay => toStay(stay, stayCharges));
}

function toStay({ id, kind, position, price, quality, sleeps }: ListedStay, charges: Stay['charges']): Stay {
  // Nobody knows what that night costs: it is what a usual one does.
  return { type: 'stay', kind, id, position, quality, sleeps, price, priceEstimated: true, charges };
}

function priced({ amount, estimated }: ListedPrice): Pick<Breakfast, 'price' | 'priceEstimated' | 'charges'> {
  return { price: amount, priceEstimated: estimated, charges: [] };
}
