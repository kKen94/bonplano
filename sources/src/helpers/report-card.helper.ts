import { eveningOffer, proposeEvenings } from 'core';
import { ALSO_AFTER_DINNER, EVENINGS_SHOWN } from '../constants/report-card.ts';
import type { ListedBasePlace } from '../models/listed-base-place.model.ts';
import type { CityMark, JudgedCity, ReportCard } from '../models/report-card.model.ts';
import { eveningUseOf, offerOf } from './base-offer.helper.ts';
import { readAround } from './read-around.helper.ts';

/**
 * Judges the base by the evenings that the app would propose with it, in cities that nobody picked.
 *
 * @param base the folder of its files.
 * @param today the day of the question: the evening is the one of the Saturday that its week ends with.
 */
export async function fillReportCard(base: string, card: ReportCard, today: string): Promise<readonly CityMark[]> {
  const marks: CityMark[] = [];

  for (const city of card.cities) {
    for (const km of card.withinKm) {
      const mark = markOf(city, km, await readAround(base, city.position, km), card, today);

      marks.push(mark);

      if (mark.nightsOut === EVENINGS_SHOWN) {
        break;
      }
    }
  }

  return marks;
}

/** Writes the marks as a table, for the page of the run. */
export function showMarks(marks: readonly CityMark[]): string {
  const head = [
    'City',
    'Within',
    'Eat',
    'Drink',
    'Cafés, clubs, cinemas',
    'Sleep',
    'In both sources',
    'With hours',
    'Evenings',
    'Of which with something after dinner',
  ];
  const rows = marks.map(({ country, km, name, ...mark }) => [
    `${name} (${country})`,
    `${km} km`,
    mark.eat,
    mark.drink,
    mark.alsoOut,
    mark.sleep,
    mark.confirmed,
    mark.withHours,
    mark.evenings,
    mark.nightsOut,
  ]);

  return [head, head.map(() => '---'), ...rows].map(cells => `| ${cells.join(' | ')} |\n`).join('');
}

function markOf(
  { country, group, id, name }: JudgedCity,
  km: number,
  places: readonly ListedBasePlace[],
  card: ReportCard,
  today: string,
): CityMark {
  const offer = offerOf({ id, name }, places, card, today);
  const uses = places.map(eveningUseOf);
  const plans = [
    ...proposeEvenings(eveningOffer(offer, saturdayOf(today)), {
      ...card.evening,
      stayKinds: [],
      dinnerKinds: [],
      eventCategories: [],
      barCategories: [],
      without: [],
      spendMore: false,
      parts: ['stay', 'dinner', 'night-out'],
    }),
  ];

  return {
    name,
    country,
    group,
    km,
    eat: uses.filter(use => use !== null && use !== 'bar').length,
    drink: uses.filter(use => use === 'bar').length,
    alsoOut: places.filter(({ kinds }) => kinds.split(';').some(kind => ALSO_AFTER_DINNER.test(kind))).length,
    sleep: offer.stays.length,
    confirmed: places.filter(({ isConfirmed }) => isConfirmed).length,
    withHours: places.filter(({ hours }) => hours !== null).length,
    evenings: plans.length,
    nightsOut: plans.filter(({ stops }) => stops.some(({ place }) => place.type !== 'dinner')).length,
  };
}

/** The Saturday that a week ends with, as "2027-01-16". */
function saturdayOf(today: string): string {
  const day = new Date(`${today}T12:00:00Z`);

  day.setUTCDate(day.getUTCDate() + 6 - day.getUTCDay());

  return day.toISOString().slice(0, 10);
}
