import type { City, WorldCity } from 'core';
import { EURO_COUNTRIES, REACH, SURROUNDINGS, TO_WRITE_BY_HAND } from '../constants/facts.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { FoundFacts } from '../models/found-facts.model.ts';
import type { Guide } from '../models/guide.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { KnownAlready } from '../models/ready-city.model.ts';
import type { Surroundings } from '../models/surroundings.model.ts';
import { languageIn, timeZoneIn } from './areas.helper.ts';
import { findBedsArea } from './beds-area.helper.ts';
import { dayIn } from './date.helper.ts';
import { askHolidays } from './holidays.helper.ts';
import { mealTimes } from './meal-times.helper.ts';
import { askPricesByYear } from './prices-by-year.helper.ts';
import { askSurroundings } from './surroundings.helper.ts';
import { usualSpends } from './usual-spends.helper.ts';
import { folderOf } from './which-city.helper.ts';

/**
 * Finds what the program needs to know of a city before it looks for its places: in the open data where it is, when
 * people eat, when they rest and who lists its beds, and in the cities that are ready what one usually spends.
 *
 * @param known all the guides, because some of them write for who comes from elsewhere, and all the cities.
 */
export async function findFacts(reader: Reader, city: WorldCity, known: KnownAlready, now: Date): Promise<FoundFacts> {
  const { country, id, name, names = {} } = city;

  if (!EURO_COUNTRIES.includes(country)) {
    throw new Error(`The app writes every price in euros, and ${name} is in ${country}, which is not in its list.`);
  }

  const { areas, position, times } = await askWithMeals(reader, id);
  const timeZone = timeZoneIn(areas);
  const today = dayIn(timeZone, now);
  const where = { center: position, reachKm: reachOf(city) };
  const alsoCalled = [...new Set(Object.values(names))];
  const codes = areas.flatMap(({ code }) => code ?? []);
  const guides = known.guides.filter(guide => guide.country === country);
  const nearby = known.ready.filter(({ facts: its }) => its.country === country);
  const sitesOn = (what: Guide['forVisitors'][number]): readonly string[] =>
    guides.filter(({ forVisitors }) => forVisitors.includes(what)).map(({ site }) => site);
  const facts: CityFacts = {
    id: folderOf(city),
    onMap: id,
    name,
    ...(alsoCalled.length === 0 ? {} : { alsoCalled }),
    country,
    language: languageIn(areas, country),
    currency: 'EUR',
    timeZone,
    ...where,
    times,
    rideFare: null,
    holidays: await askHolidays(reader, country, codes, today),
    restaurantPrices: await askPricesByYear(reader, country, today),
    usualSpends: usualSpends(nearby, today),
    bedsArea: await findBedsArea(reader, where, [name, ...alsoCalled, ...areas.flatMap(area => area.names)]),
    agenda: null,
    visitorGuides: { food: sitesOn('food'), visit: sitesOn('visit') },
  };

  return {
    facts,
    text: tell(
      facts,
      nearby.map(({ facts: { name: other } }) => other),
    ),
  };
}

/** Asks what is around a city, and further away when too few of its restaurants say when they are open. */
async function askWithMeals(reader: Reader, id: string): Promise<Surroundings & Pick<City, 'times'>> {
  for (const reachKm of SURROUNDINGS.reachKm) {
    const around = await askSurroundings(reader, id, reachKm);
    const times = mealTimes(around.hours);

    if (times !== null) {
      return { ...around, times };
    }
  }

  throw new Error(`Too few restaurants within ${SURROUNDINGS.reachKm.at(-1)} km say when they are open.`);
}

/** How far from the middle of a city its places can be, by how many people live there. */
function reachOf({ people = 0 }: WorldCity): number {
  const km = REACH.km * Math.cbrt(people / REACH.people);

  return Math.round(Math.min(REACH.most, Math.max(REACH.least, km)));
}

function tell(facts: CityFacts, nearby: readonly string[]): string {
  const { bedsArea, country, holidays, id, language, name, reachKm, timeZone, times } = facts;
  const guess =
    nearby.length === 0
      ? `nobody can guess it: no other city of ${country} is ready`
      : `it is the usual one in ${nearby.join(', ')}`;

  return [
    `## ${name}: data/${id}/city.json`,
    '',
    'Found in the open data, for somebody to look at:',
    '',
    `- people speak "${language}", and the time is the one of ${timeZone}`,
    `- they have lunch at ${toClock(times.lunch.usual)} and dinner at ${toClock(times.dinner.usual)}`,
    `- its places are the ones within ${reachKm} km of the middle`,
    `- its public holidays are known until ${holidays.until}`,
    `- its beds are ${bedsArea === null ? 'in no table of Inside Airbnb: it has none' : `the ones of ${bedsArea}`}`,
    `- where no page says a price, ${guess}`,
    '',
    'To write by hand, when somebody knows it:',
    '',
    ...TO_WRITE_BY_HAND.map(line => `- ${line}`),
    '',
    '',
  ].join('\n');
}

/** Writes minutes after midnight as a clock does: "13:30". */
function toClock(minutes: number): string {
  return [Math.floor(minutes / 60), minutes % 60].map(part => part.toString().padStart(2, '0')).join(':');
}
