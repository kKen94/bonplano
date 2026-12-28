import type { PlannedDay, TripPlan, TripStop, Way } from 'core';
import type { TFunction } from 'i18next';
import { PLACE_LOOKS } from '@/constants/places';
import { capital } from '@/helpers/capital.helper';
import { formatTime, roundTime } from '@/helpers/clock.helper';
import { nameOf, wordOf } from '@/helpers/plan-words.helper';
import type { CityData } from '@/models/city-data.model';
import type { DayRow } from '@/models/day-row.model';

/** How to get to a stop, in words. */
function wayTo({ minutesOnFoot, ride }: Way, fromStay: boolean, t: TFunction): string {
  if (ride) {
    return t(fromStay ? 'plan.byRideFromStay' : 'plan.byRide');
  }

  return t(fromStay ? 'plan.onFootFromStay' : 'plan.onFoot', { count: minutesOnFoot });
}

/** How to get back to sleep, in words, or null when they do not sleep there. */
export function wayBackOf({ wayBack }: PlannedDay, t: TFunction): string | null {
  if (wayBack === null) {
    return null;
  }

  return wayBack.ride ? t('plan.backByRide') : t('plan.backOnFoot', { count: wayBack.minutesOnFoot });
}

/** When a stop is: its part of the day where there are many of them, and from when to when. */
function whenOf({ from, part, place, to }: TripStop, isTrip: boolean, t: TFunction): string {
  const time = `${formatTime(roundTime(from))}–${formatTime(roundTime(to))}`;

  // An event says by itself when it is, and a drink is not "the evening".
  return isTrip && place.type !== 'event' && place.type !== 'bar' ? `${t(`part.${part}`)}, ${time}` : time;
}

/** What a stop is, or nothing when its part of the day is there and says it already: breakfast is a breakfast. */
function whatOf({ part, place }: TripStop, isTrip: boolean, t: TFunction): string {
  const word = capital(t(wordOf(place)));

  return isTrip && word === t(`part.${part}`) ? '' : word;
}

/**
 * Turns a day of a plan into what its page shows, stop by stop.
 *
 * @param plan the plan.
 * @param day one of its days.
 * @param amounts what each stop costs to everybody together, in their order, as the bill of the plan says.
 * @param data the city.
 * @param t the texts.
 */
export function dayRows(
  { days, stay }: TripPlan,
  { costs, stops }: PlannedDay,
  amounts: readonly number[],
  data: CityData,
  t: TFunction,
): DayRow[] {
  const isTrip = days.length > 1;

  return stops.map((stop, index) => {
    const { place, way } = stop;
    const { icon, section } = PLACE_LOOKS[place.type];
    const ofThePlace = costs.filter(({ placeId }) => placeId === place.id);

    return {
      place,
      costs: ofThePlace,
      section,
      icon,
      when: whenOf(stop, isTrip, t),
      name: nameOf(place, data, t),
      what: whatOf(stop, isTrip, t),
      amount: amounts[index] ?? 0,
      estimated: ofThePlace.some(({ estimated }) => estimated),
      way: way && wayTo(way, index === 0 && stay !== null, t),
    };
  });
}
