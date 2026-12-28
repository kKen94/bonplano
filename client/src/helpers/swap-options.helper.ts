import type { TripPlan } from 'core';
import type { TFunction } from 'i18next';
import { PLACE_LOOKS } from '@/constants/places';
import { capital } from '@/helpers/capital.helper';
import { formatTime, roundTime } from '@/helpers/clock.helper';
import { lookUp } from '@/helpers/look-up.helper';
import { nameOf, wordOf } from '@/helpers/plan-words.helper';
import { ratingOf } from '@/helpers/stop-facts.helper';
import { idsIn } from '@/helpers/swaps.helper';
import type { CityData } from '@/models/city-data.model';
import type { SwapOption } from '@/models/swap-option.model';

/**
 * Says what each of some plans has that another one has not.
 *
 * @param now the plan somebody is looking at.
 * @param others the same plan, with something else in the place of one of its stops, or of the stay.
 * @param date the day of the stop, or null for the stay.
 * @param data the city.
 * @param t the texts.
 * @param language the language of the app.
 */
export function swapOptions(
  now: TripPlan,
  others: readonly TripPlan[],
  date: string | null,
  data: CityData,
  t: TFunction,
  language: string,
): SwapOption[] {
  const before = idsIn(now, date);

  return others.flatMap(({ days, stay, total }): SwapOption[] => {
    const more = Math.round(total) - Math.round(now.total);

    if (date === null) {
      return stay === null
        ? []
        : [
            {
              id: stay.id,
              icon: 'bed' as const,
              section: 'sleep' as const,
              name: nameOf(stay, data, t),
              what: ratingOf(lookUp(data.stays, stay.id), t, language),
              more,
            },
          ];
    }

    return days
      .filter(day => day.date === date)
      .flatMap(({ stops }) => stops.filter(({ place }) => !before.includes(place.id)))
      .slice(0, 1)
      .map(({ from, place }) => ({
        id: place.id,
        ...PLACE_LOOKS[place.type],
        name: nameOf(place, data, t),
        what: `${capital(t(wordOf(place)))}, ${formatTime(roundTime(from))}`,
        more,
      }));
  });
}
