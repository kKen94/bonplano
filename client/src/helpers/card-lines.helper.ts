import type { PlannedDay, TripPlan } from 'core';
import type { TFunction } from 'i18next';
import { ON_A_CARD } from '@/constants/cards';
import { SHORT_DAY } from '@/constants/date-formats';
import { formatDay } from '@/helpers/calendar.helper';
import { formatTime, roundTime } from '@/helpers/clock.helper';
import { nameOf } from '@/helpers/plan-words.helper';
import type { CardLine } from '@/models/card-line.model';
import type { CityData } from '@/models/city-data.model';

/** The names of the best stops of a day, in the order they come. */
function bestOf({ stops }: PlannedDay, data: CityData, t: TFunction): string {
  const best = [...stops].sort((one, other) => other.place.quality - one.place.quality).slice(0, ON_A_CARD.stops);

  return stops
    .filter(stop => best.includes(stop))
    .map(({ place }) => nameOf(place, data, t))
    .join(', ');
}

/** What the card of a plan says of it: the stops of an evening or of a day, or the first days of a trip. */
export function cardLines({ days, stay }: TripPlan, data: CityData, t: TFunction, language: string): CardLine[] {
  const night = stay === null ? [] : [{ key: 'stay', when: t('plan.night'), what: nameOf(stay, data, t) }];

  if (days.length === 1) {
    const stops = days.flatMap(day => day.stops);

    return [
      ...stops.map(({ from, place }) => ({
        key: place.id,
        when: formatTime(roundTime(from)),
        what: nameOf(place, data, t),
      })),
      ...night,
    ];
  }

  return [
    ...night,
    ...days
      .filter(({ stops }) => stops.length > 0)
      .slice(0, ON_A_CARD.days)
      .map(day => ({
        key: day.date,
        when: formatDay(day.date, language, SHORT_DAY),
        what: bestOf(day, data, t),
      })),
  ];
}
