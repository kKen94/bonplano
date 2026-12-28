import { EVIDENCE_KINDS, OPINIONS } from '../constants.ts';
import type { CityEvidence, NotedEvidence, NotedPlace } from '../models/evidence.model.ts';
import { isDay } from './date.helper.ts';

/**
 * Looks for the slips of whoever wrote the evidence by hand, which a program would take for facts.
 *
 * @returns one line for each, empty when there is none.
 */
export function checkEvidence({ leftOut, pages, places }: CityEvidence): readonly string[] {
  const ids = places.map(({ id }) => id);
  const out = leftOut.map(({ name }) => name);

  return [
    ...Object.entries(pages)
      .filter(([, { date }]) => date !== undefined && !isDay(date))
      .map(([url, { date = '' }]) => `${url}: "${date}" is not a day`),
    ...ids.filter((id, index) => ids.indexOf(id) !== index).map(id => `${id}: it is there twice`),
    ...places.flatMap(place => {
      const problems = [...checkPlace(place, out), ...checkUses(place, pages)];

      return problems.map(problem => `${place.name}: ${problem}`);
    }),
  ];
}

function checkPlace({ hours, id, name, where }: NotedPlace, leftOut: readonly string[]): readonly string[] {
  return [
    ...(leftOut.includes(name) ? ['it is both listed and left out'] : []),
    // An id of the map says where the place is, and any other says nothing.
    ...(/^[nwr]\d+$/.test(id) === (where === undefined) ? [] : [`nobody can tell where "${id}" is`]),
    ...(hours === undefined || isDay(hours.date) ? [] : [`"${hours.date}" is not a day`]),
  ];
}

function checkUses({ evidence }: NotedPlace, pages: CityEvidence['pages']): readonly string[] {
  return Object.entries(evidence).flatMap(([kind, noted]) => [
    ...(EVIDENCE_KINDS.some(known => known === kind) ? [] : [`"${kind}" is not a kind of place`]),
    ...checkVoices(noted, pages),
    ...checkAmounts(noted),
  ]);
}

function checkVoices({ voices }: NotedEvidence, pages: CityEvidence['pages']): readonly string[] {
  return voices.flatMap(({ opinion, url }) => [
    ...(url in pages ? [] : [`${url} is not among the pages`]),
    ...(OPINIONS.some(known => known === opinion) ? [] : [`"${opinion}" is not an opinion`]),
  ]);
}

function checkAmounts({ prices = [], spend, spendAtLunch }: NotedEvidence): readonly string[] {
  const spends = [spend, spendAtLunch].filter(amount => amount !== undefined);

  return [
    ...[...prices, ...spends].filter(({ date }) => !isDay(date)).map(({ date }) => `"${date}" is not a day`),
    ...prices.filter(({ amount }) => !(amount > 0)).map(({ item }) => `${item} has no price`),
    // Only what is free can do without a page that says so.
    ...spends
      .filter(({ amount, url }) => !(amount >= 0) || (amount > 0 && url === undefined))
      .map(() => 'what one spends there comes from no page'),
  ];
}
