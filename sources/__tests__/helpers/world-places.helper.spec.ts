import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readWorldPlaces } from '../../src/helpers/world-places.helper.ts';
import type { WorldPlace } from '../../src/models/world-place.model.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';
import { fileOf } from '../fixtures/remote-file.fixture.ts';
import { type DrawnMap, mapOf } from '../fixtures/world-map.fixture.ts';

const BAR = { name: 'Bar Uno', amenity: 'bar' };
const PARK = { name: 'Giardini', leisure: 'park' };
const CASTLE = { name: 'Castello', historic: 'castle' };

describe('readWorldPlaces', () => {
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'world-'));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  async function placesOf(drawn: DrawnMap): Promise<WorldPlace[]> {
    return (await allOf(readWorldPlaces(fileOf(mapOf(drawn, 2)), folder))).flat();
  }

  it('Given a bar, a park and a castle, When the map is read, Then each is there, halfway between its walls', async () => {
    const places = await placesOf({
      points: [
        { id: 1, latitude: 44.5, longitude: 11.3, tags: BAR, date: '2026-10-01' },
        { id: 2, latitude: 10, longitude: 20 },
        { id: 3, latitude: 12, longitude: 20 },
        { id: 4, latitude: 12, longitude: 26 },
        { id: 5, latitude: -30, longitude: -70 },
        { id: 6, latitude: -31, longitude: -72 },
      ],
      lines: [
        { id: 1, points: [2, 3, 4, 2], tags: PARK, date: '2026-10-02' },
        { id: 7, points: [5, 6] },
      ],
      groups: [{ id: 1, members: [{ id: 7 }], tags: CASTLE, date: '2026-10-03' }],
    });

    expect(places).toEqual([
      { id: 'n1', tags: BAR, date: '2026-10-01', position: { latitude: 44.5, longitude: 11.3 } },
      { id: 'w1', tags: PARK, date: '2026-10-02', position: { latitude: 11, longitude: 23 } },
      { id: 'r1', tags: CASTLE, date: '2026-10-03', position: { latitude: -30.5, longitude: -71 } },
    ]);
  });

  it('Given a line that is a place and a part of another, When the map is read, Then both are there', async () => {
    const places = await placesOf({
      points: [{ id: 5, latitude: 4, longitude: 6 }],
      lines: [{ id: 7, points: [5], tags: PARK }],
      groups: [{ id: 1, members: [{ id: 7 }], tags: CASTLE }],
    });

    expect(places.map(({ id, position }) => [id, position.latitude])).toEqual([
      ['w7', 4],
      ['r1', 4],
    ]);
  });

  it('Given walls of which some points are missing, When the map is read, Then the others say where the place is', async () => {
    const places = await placesOf({
      points: [{ id: 5, latitude: 4, longitude: 6 }],
      lines: [
        { id: 7, points: [5, 99], tags: PARK },
        { id: 8, points: [98, 99], tags: { ...PARK, name: 'Nowhere' } },
      ],
      groups: [{ id: 1, members: [{ id: 9 }], tags: CASTLE }],
    });

    expect(places).toEqual([expect.objectContaining({ id: 'w7', position: { latitude: 4, longitude: 6 } })]);
  });

  it('Given places that closed and are still on the map, When it is read, Then they are not there', async () => {
    const gone = { 'disused:amenity': 'bar' };
    const places = await placesOf({
      points: [{ id: 1, tags: { ...BAR, ...gone } }, { id: 2 }, { id: 3, tags: BAR }],
      lines: [
        { id: 7, points: [2], tags: { ...PARK, ...gone } },
        { id: 8, points: [2] },
      ],
      groups: [{ id: 1, members: [{ id: 8 }], tags: { ...CASTLE, ...gone } }],
    });

    expect(places.map(({ id }) => id)).toEqual(['n3']);
  });

  it('Given hours that somebody wrote on two lines, When the map is read, Then the place is there with its hours', async () => {
    const inn = { name: 'Trattoria', amenity: 'restaurant', opening_hours: 'breakfast\u2028dinner' };
    const places = await placesOf({
      points: [{ id: 5, latitude: 4, longitude: 6 }],
      lines: [{ id: 7, points: [5], tags: inn }],
    });

    expect(places.map(({ id, tags }) => [id, tags])).toEqual([['w7', inn]]);
  });

  it('Given an empty map, When it is read, Then there is no place', async () => {
    await expect(placesOf({})).resolves.toEqual([]);
  });
});
