import { describe, expect, it, vi } from 'vitest';
import { askMap, checkMapDate, isWholeMap, mapQuery, readMap } from '../../src/helpers/map.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { CENTER, TODAY, facts, noted } from '../fixtures/city.fixture.ts';

const TIMESTAMP = '2026-05-01T10:20:30Z';
const osm3s = { timestamp_osm_base: '2026-12-26T19:35:06Z' };

describe('askMap', () => {
  it('Given places that are on the map and one that is not, When it is asked, Then it is asked once, for the first', async () => {
    const answer = { osm3s, elements: [{ type: 'node', id: 1, lat: 44.5, lon: 11.3, timestamp: TIMESTAMP }] };
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(Buffer.from(JSON.stringify(answer)));
    const places = [
      noted(1, {}),
      noted(2, {}),
      noted(3, {}, { id: 'not-on-the-map', where: { address: 'Via Roma 1', position: CENTER } }),
    ];
    const map = await askMap({ readData }, facts(), places);

    expect([...map.places.keys()]).toEqual(['n1']);
    expect(map.date).toBe('2026-12-26');
    expect(readData.mock.calls).toEqual([
      [
        'https://overpass.private.coffee/api/interpreter',
        { days: 0.5, daysWhenBusy: 14, question: mapQuery(facts(), ['n1', 'n2']), isWhole: isWholeMap },
      ],
    ]);
  });
});

describe('checkMapDate', () => {
  it.each([
    ['of today', TODAY, []],
    ['of last night', '2026-12-26', []],
    ['older', '2026-12-25', ['the map is the one of 2026-12-25: its server has not answered since']],
  ])('Given a map %s, When its day is checked, Then somebody knows when it is not fresh', (_, date, expected) => {
    expect(checkMapDate(date, TODAY)).toEqual(expected);
  });
});

describe('isWholeMap', () => {
  it.each([
    ['all the places', '{"osm3s":{},"elements":[{"type":"node","id":1}]}', true],
    ['no place at all', '{"osm3s":{},"elements":[]}', true],
    // It says so with the same status as a good answer.
    ['some places, and that it gave up', '{"osm3s":{},"elements":[{}],"remark":"runtime error: timed out"}', false],
    ['some places, and not of which day', '{"elements":[{}]}', false],
    ['that it is busy', '<html>The server is probably too busy to handle your request.</html>', false],
    ['something else', '{}', false],
  ])('Given an answer with %s (%s), When it is checked, Then whether it is whole is %s', (_, answer, expected) => {
    expect(isWholeMap(Buffer.from(answer))).toBe(expected);
  });
});

describe('mapQuery', () => {
  it('Given a city, When the question is written, Then it asks for all that can be a gem around its middle', () => {
    const question = mapQuery(facts(), []);

    expect(question).toMatch(
      /^\[out:json\]\[timeout:60\]\[maxsize:67108864\];\(nwr\(around:7000,45,9\)\[name\]\[amenity~"\^\(/,
    );
    expect(question).toMatch(/nwr\(around:7000,45,9\)\[name\]\[historic~"\^\([a-z_|]+\)\$"\];\);out meta center;$/);
    expect(question).toContain('nwr(around:7000,45,9)[name][leisure~"^(garden|park)$"];');
  });

  it('Given places of each sort, When the question is written, Then it asks for each by its number too', () => {
    expect(mapQuery(facts(), ['n1', 'w20', 'n3', 'r400'])).toMatch(
      /;node\(id:1,3\);way\(id:20\);relation\(id:400\);\);out meta center;$/,
    );
  });

  it('Given points alone, When the question is written, Then it does not ask for the rest', () => {
    expect(mapQuery(facts(), ['n1'])).toMatch(/;node\(id:1\);\);out meta center;$/);
  });
});

describe('readMap', () => {
  it('Given a point and a building, When the answer is read, Then each has its position and its page', () => {
    const { date, places } = readMap({
      osm3s,
      elements: [
        { type: 'node', id: 1, lat: 44.5, lon: 11.3, tags: { name: 'Bar' }, timestamp: TIMESTAMP },
        { type: 'way', id: 1, center: { lat: 44.6, lon: 11.4 }, timestamp: TIMESTAMP },
      ],
    });

    // The day of the map, and not the one that somebody last changed a place.
    expect(date).toBe('2026-12-26');
    expect([...places]).toEqual([
      [
        'n1',
        {
          position: { latitude: 44.5, longitude: 11.3 },
          tags: { name: 'Bar' },
          url: 'https://www.openstreetmap.org/node/1',
          date: '2026-05-01',
        },
      ],
      [
        'w1',
        {
          position: { latitude: 44.6, longitude: 11.4 },
          tags: {},
          url: 'https://www.openstreetmap.org/way/1',
          date: '2026-05-01',
        },
      ],
    ]);
  });

  it('Given an answer without any position, When it is read, Then nothing can be near the place', () => {
    const { places } = readMap({ osm3s, elements: [{ type: 'node', id: 1, timestamp: TIMESTAMP }] });

    expect(places.get('n1')?.position).toEqual({ latitude: NaN, longitude: NaN });
  });
});
