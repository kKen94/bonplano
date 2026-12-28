import { describe, expect, it, vi } from 'vitest';
import { askMap, isWholeMap, mapQuery, readMap } from '../../src/helpers/map.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { CENTER, noted } from '../fixtures/city.fixture.ts';

const TIMESTAMP = '2026-05-01T10:20:30Z';

describe('askMap', () => {
  it('Given places that are on the map and one that is not, When it is asked, Then it is asked for the first', async () => {
    const answer = { elements: [{ type: 'node', id: 1, lat: 44.5, lon: 11.3, timestamp: TIMESTAMP }] };
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(Buffer.from(JSON.stringify(answer)));
    const places = [
      noted(1, {}),
      noted(2, {}),
      noted(3, {}, { id: 'not-on-the-map', where: { address: 'Via Roma 1', position: CENTER } }),
    ];
    const map = await askMap({ readData, readPage: vi.fn<Reader['readPage']>() }, places);

    expect([...map.keys()]).toEqual(['n1']);
    expect(readData.mock.calls).toEqual([
      [
        'https://overpass-api.de/api/interpreter',
        { days: 0.5, question: '[out:json][timeout:60];(node(id:1,2););out meta center;', isWhole: isWholeMap },
      ],
    ]);
  });
});

describe('isWholeMap', () => {
  it.each([
    ['all the places', '{"elements":[{"type":"node","id":1}]}', true],
    ['no place at all', '{"elements":[]}', true],
    // It says so with the same status as a good answer.
    ['some places, and that it gave up', '{"elements":[{}],"remark":"runtime error: Query timed out"}', false],
    ['that it is busy', '<html>The server is probably too busy to handle your request.</html>', false],
    ['something else', '{}', false],
  ])('Given an answer with %s (%s), When it is checked, Then whether it is whole is %s', (_, answer, expected) => {
    expect(isWholeMap(Buffer.from(answer))).toBe(expected);
  });
});

describe('mapQuery', () => {
  it('Given places of each sort, When the question is written, Then it asks for each by its number', () => {
    expect(mapQuery(['n1', 'w20', 'n3', 'r400'])).toBe(
      '[out:json][timeout:60];(node(id:1,3);way(id:20);relation(id:400););out meta center;',
    );
  });

  it('Given points alone, When the question is written, Then it does not ask for the rest', () => {
    expect(mapQuery(['n1'])).toBe('[out:json][timeout:60];(node(id:1););out meta center;');
  });
});

describe('readMap', () => {
  it('Given a point and a building, When the answer is read, Then each has its position and its page', () => {
    const places = readMap({
      elements: [
        { type: 'node', id: 1, lat: 44.5, lon: 11.3, tags: { name: 'Bar' }, timestamp: TIMESTAMP },
        { type: 'way', id: 1, center: { lat: 44.6, lon: 11.4 }, timestamp: TIMESTAMP },
      ],
    });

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
    const places = readMap({ elements: [{ type: 'node', id: 1, timestamp: TIMESTAMP }] });

    expect(places.get('n1')?.position).toEqual({ latitude: NaN, longitude: NaN });
  });
});
