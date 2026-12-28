import type { WorldCity } from 'core';
import { WORLD_PARTS } from '@/constants/world';
import { findCities, toFindableCities } from '@/helpers/find-by-name.helper';
import { partOf } from '@/helpers/world-part.helper';
import { cutWorld } from '../../scripts/helpers/cut-world.helper.ts';
import { WORLD } from '../fixtures/city.fixture';

const PARTS = cutWorld(WORLD, ['en', 'it']);

/** What somebody finds by typing something, in the one file that the app downloads for it. */
function found(typed: string): readonly WorldCity[] {
  return findCities(toFindableCities(PARTS[partOf(typed)]?.cities ?? []), typed);
}

describe('the list of the world, cut in files', () => {
  it('Given a list, When it is cut, Then there is always the same number of files, even when some are empty', () => {
    expect(PARTS).toHaveLength(WORLD_PARTS);
    expect(cutWorld([], ['en'])).toEqual(Array.from({ length: WORLD_PARTS }, () => ({ countries: {}, cities: [] })));
  });

  it.each(['Sampletown', 'Lisboa', 'Lisbon', 'Lisbona', "L'Aquila", 'aquila', 'laquila', 'San Pi', 'Y'])(
    'Given somebody who types "%s", When they look in the file of its first letters, Then it is there',
    typed => {
      expect(found(typed)).toHaveLength(1);
      expect(found(typed.slice(0, 4)).length).toBeGreaterThanOrEqual(1);
    },
  );

  it('Given two cities that begin in the same way, When they are found, Then the one with more people is first', () => {
    expect(found('sam').map(({ name }) => name)).toEqual(['Samara', 'Sampletown']);
  });

  it('Given a file, When it is written, Then it has the names of its countries, and no others', () => {
    const { countries } = PARTS[partOf('sam')] ?? { countries: {} };

    expect(countries).toEqual({ IT: { en: 'Italy', it: 'Italia' }, RU: { en: 'Russia', it: 'Russia' } });
  });
});
