import { PATIENCE } from '@/constants/fetching';
import { loadCities, loadCity, loadMap, loadWorld } from '@/helpers/city-data.helper';
import { partOf } from '@/helpers/world-part.helper';
import {
  ATTRIBUTIONS,
  CITY,
  EVERYTHING,
  FLAT,
  ON_THE_MAP,
  PHOTOGRAPHS,
  QUARTET,
  TRATTORIA,
} from '../fixtures/city.fixture';
import { serve } from '../fixtures/site.fixture';

describe('the cities of the site', () => {
  it('Given the list of the cities, When it is read, Then each has what the form needs', async () => {
    serve(EVERYTHING);

    expect(await loadCities()).toEqual({
      cities: [
        {
          id: 'sampletown',
          onMap: 'n1',
          name: 'Sampletown',
          timeZone: 'Europe/Rome',
          times: CITY.times,
          has: { stays: true, events: true },
        },
      ],
      world: ATTRIBUTIONS.places,
    });
  });

  it('Given a city, When it is read, Then all that it lists can be found by its id', async () => {
    serve(EVERYTHING);

    const { attributions, files, listed, stays } = await loadCity('sampletown');

    expect(files).toEqual(EVERYTHING);
    expect(attributions).toEqual(ATTRIBUTIONS);
    expect(['trattoria', 'quartet', 'photographs'].map(id => listed.get(id))).toEqual([
      TRATTORIA,
      QUARTET,
      PHOTOGRAPHS,
    ]);
    expect(stays.get('flat')).toEqual(FLAT);
  });

  it('Given its map, When it is read, Then what is there can be looked for by its name', async () => {
    serve(EVERYTHING);

    const { attribution, places } = await loadMap('sampletown');

    expect(attribution).toEqual(ATTRIBUTIONS.places);
    expect(places.at(-3)).toEqual({ item: ON_THE_MAP[1], words: ['osteria', 'del', 'sole'] });
  });

  it('Given the beginning of a name, When its part of the world is read, Then each city is there with all its names', async () => {
    serve(EVERYTHING);

    const { cities, countries } = await loadWorld(partOf('lis'));

    expect(cities.map(({ words }) => words.join(' '))).toEqual(['lisboa', 'lisbon', 'lisbona']);
    expect(countries).toEqual({ PT: { en: 'Portugal', it: 'Portogallo' } });
  });

  it('Given its events, When it is read, Then the last day that has one is known', async () => {
    serve(EVERYTHING);
    expect((await loadCity('sampletown')).lastEvent).toBe('2027-01-17');

    serve({ ...EVERYTHING, events: [] });
    expect((await loadCity('sampletown')).lastEvent).toBe('');
  });

  it('Given a file that is not there, When the city is read, Then it is an error, and not half a city', async () => {
    serve(EVERYTHING);

    await expect(loadCity('nowhere')).rejects.toThrow('"nowhere/city.json" answers 404.');
  });

  it('Given a site that never answers, When a file is waited for, Then in the end it is given up', async () => {
    jest.useFakeTimers();
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      (_, options) =>
        new Promise((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () => {
            reject(new Error('It was given up.'));
          });
        }),
    );
    const answer = expect(loadCities()).rejects.toThrow('It was given up.');

    jest.advanceTimersByTime(PATIENCE);

    await answer;
  });
});
