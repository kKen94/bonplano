import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readyCities } from '../../scripts/helpers/ready-cities.helper';
import { CITY, EVERYTHING, ONLY_PLACES } from '../fixtures/city.fixture';

describe('the cities that the app can show', () => {
  let folder = '';

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'ready-'));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  /** Writes the files of a city, but the ones that are not there yet. */
  function addCity(id: string, name: string, files = EVERYTHING, ...missing: readonly string[]): void {
    const { events, exhibitions, places, stays } = files;
    const all = {
      'city.json': { ...CITY, id, name },
      'places.json': { places },
      'stays.json': { stays },
      'events.json': { events, exhibitions },
      'map.json': { places: [] },
    };

    mkdirSync(join(folder, id));
    Object.entries(all)
      .filter(([file]) => !missing.includes(file))
      .forEach(([file, content]) => {
        writeFileSync(join(folder, id, file), JSON.stringify(content));
      });
  }

  it('Given some cities, When they are listed, Then they are by name, each with what the form needs', () => {
    addCity('siena', 'Siena');
    addCity('ancona', 'Ancona');
    writeFileSync(join(folder, 'README.md'), 'One folder for each city.');

    const { onMap, times, timeZone } = CITY;
    const common = { onMap, times, timeZone, has: { stays: true, events: true } };

    expect(readyCities(folder)).toEqual([
      { id: 'ancona', name: 'Ancona', ...common },
      { id: 'siena', name: 'Siena', ...common },
    ]);
  });

  it('Given a city whose beds and events nobody publishes, When it is listed, Then the form knows it', () => {
    addCity('siena', 'Siena', ONLY_PLACES);

    expect(readyCities(folder)).toMatchObject([{ id: 'siena', has: { stays: false, events: false } }]);
  });

  it.each(['city.json', 'places.json', 'stays.json', 'events.json', 'map.json'])(
    'Given a city that is being prepared, When it still has no "%s", Then the app does not know it',
    missing => {
      addCity('ancona', 'Ancona');
      addCity('siena', 'Siena', EVERYTHING, missing);

      expect(readyCities(folder).map(({ id }) => id)).toEqual(['ancona']);
    },
  );
});
