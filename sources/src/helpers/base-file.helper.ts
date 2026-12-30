import { BASE_FIELDS, BASE_TAGS, ENGLISH_NAME_TAG, POSITION_DECIMALS, SITE_TAGS } from '../constants/base.ts';
import type { BasePlace } from '../models/base-place.model.ts';
import type { ListedBasePlace } from '../models/listed-base-place.model.ts';
import { addressOf } from './address.helper.ts';
import { nameOf } from './name.helper.ts';

/** Writes a place as the files of the base have it. */
export function toListed(place: BasePlace): ListedBasePlace {
  const { date, id, isConfirmed, position, tags } = place;
  const name = nameOf(place);
  const english = tags[ENGLISH_NAME_TAG];

  return {
    id,
    name,
    english: english === undefined || english === name || /\p{Script=Latin}/u.test(name) ? null : english,
    latitude: Number(position.latitude.toFixed(POSITION_DECIMALS)),
    longitude: Number(position.longitude.toFixed(POSITION_DECIMALS)),
    kinds: kindsOf(tags).join(';'),
    cuisine: tags['cuisine'] ?? null,
    address: addressOf(place),
    site: SITE_TAGS.map(tag => tags[tag]).find(site => site !== undefined) ?? null,
    hours: tags['opening_hours'] ?? null,
    date,
    isConfirmed,
  };
}

/** Writes a file of the base: a table, with the names of the columns once for all and a place on each line. */
export function toBaseFile(places: readonly ListedBasePlace[]): string {
  const rows = places.map(place => JSON.stringify(BASE_FIELDS.map(field => place[field])));

  return `{"fields": ${JSON.stringify(BASE_FIELDS)},\n"places": [\n${rows.join(',\n')}\n]}\n`;
}

/** Reads a file of the base again. */
export function readBaseFile(text: string): readonly ListedBasePlace[] {
  const { fields, places } = JSON.parse(text) as {
    readonly fields: readonly string[];
    readonly places: readonly (readonly unknown[])[];
  };

  return places.map(row => {
    const place = Object.fromEntries(fields.map((field, index) => [field, row[index]]));

    if (!isListed(place)) {
      throw new Error(`A file of the base does not say what it should of its places, but only: ${fields.join(', ')}.`);
    }

    return place;
  });
}

function isListed(place: object): place is ListedBasePlace {
  return BASE_FIELDS.every(field => field in place);
}

/** What the map calls a place: all that the base looks for, in its order. */
function kindsOf(tags: BasePlace['tags']): readonly string[] {
  return Object.entries(BASE_TAGS).flatMap(([key, values]) => {
    const value = tags[key] ?? '';

    return values.split('|').includes(value) ? [value] : [];
  });
}
