import type { BasePlace } from '../../src/models/base-place.model.ts';
import type { ListedBasePlace } from '../../src/models/listed-base-place.model.ts';
import type { OtherPlace } from '../../src/models/other-place.model.ts';
import type { WorldPlace } from '../../src/models/world-place.model.ts';
import { CENTER, TODAY } from './city.fixture.ts';

type Tags = Readonly<Record<string, string>>;

/** A bar in the middle of the city, when a test does not say otherwise. */
export function worldPlace(
  name: string,
  tags: Tags = { amenity: 'bar' },
  changes: Partial<WorldPlace> = {},
): WorldPlace {
  return { id: `n-${name}`, tags: { name, ...tags }, date: TODAY, position: CENTER, ...changes };
}

/** The same, as somebody other than the map has it. */
export function otherPlace(
  name: string,
  tags: Tags = { amenity: 'bar' },
  changes: Partial<OtherPlace> = {},
): OtherPlace {
  return { id: `o-${name}`, tags: { name, ...tags }, position: CENTER, confidence: 1, isClosed: false, ...changes };
}

export function basePlace(name: string, tags: Tags = { amenity: 'bar' }, changes: Partial<BasePlace> = {}): BasePlace {
  return { ...worldPlace(name, tags), isConfirmed: false, ...changes };
}

export function listedPlace(name: string, changes: Partial<ListedBasePlace> = {}): ListedBasePlace {
  return {
    id: `n-${name}`,
    name,
    english: null,
    ...CENTER,
    kinds: 'bar',
    cuisine: null,
    address: null,
    site: null,
    hours: null,
    date: TODAY,
    isConfirmed: false,
    ...changes,
  };
}
