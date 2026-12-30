import { describe, expect, it } from 'vitest';
import { BASE_TAGS } from '../../src/constants/base.ts';
import { openBlock, sieveOf } from '../../src/helpers/map-block.helper.ts';
import { createPointReader } from '../../src/helpers/map-points.helper.ts';
import type { MapPoint } from '../../src/models/map-element.model.ts';
import type { SoughtPoints } from '../../src/models/sought-points.model.ts';
import { dataOf, deltasIn, type DrawnPoint, field, numbersIn, plainField } from '../fixtures/world-map.fixture.ts';

function sought(...ids: readonly number[]): SoughtPoints {
  const nowhere = (): Float64Array => new Float64Array(ids.length).fill(NaN);

  return { ids: Float64Array.from(ids), latitudes: nowhere(), longitudes: nowhere() };
}

/** Reads some blocks of points one after the other. */
function readAll(blocks: readonly Buffer[], points = sought()): readonly MapPoint[] {
  const read = createPointReader(points);

  return blocks.flatMap(bytes => {
    const block = openBlock(bytes, sieveOf(BASE_TAGS));

    return block.groups.flatMap(group => read(block, group));
  });
}

const blockOfPoints = (...points: readonly DrawnPoint[]): Buffer => dataOf({ points });

describe('createPointReader', () => {
  const bar = {
    id: 9_876_543_210,
    latitude: -33.4488897,
    longitude: -70.6692655,
    tags: { name: 'Bar Uno', amenity: 'bar', wheelchair: 'yes' },
    date: '2026-11-30',
  };

  it('Given points that are places and others that are not, When they are read, Then only the places are there', () => {
    const points = [
      { id: 7, latitude: 44.5, longitude: 11.3 },
      { id: 8, tags: { name: 'Via Roma', highway: 'bus_stop' } },
      { id: 9, tags: { amenity: 'bar' } },
      bar,
    ];

    expect(readAll([blockOfPoints(...points)])).toEqual([
      {
        id: 9_876_543_210,
        tags: { name: 'Bar Uno', amenity: 'bar' },
        date: '2026-11-30',
        position: { latitude: -33.4488897, longitude: -70.6692655 },
      },
    ]);
  });

  it('Given the points that the lines are made of, When all of them go by, Then it is known where each is', () => {
    const points = sought(7, 8, 50, 60, 70);

    readAll(
      [
        blockOfPoints({ id: 6 }, { id: 7, latitude: 44.5, longitude: 11.3 }, { id: 9, latitude: 1 }),
        blockOfPoints({ id: 50, latitude: -1, longitude: 2 }, { id: 60, latitude: 0, longitude: -180 }),
      ],
      points,
    );

    // The eighth is not on the map any more, and the seventieth would come after its end.
    expect([...points.latitudes]).toEqual([44.5, NaN, -1, 0, NaN]);
    expect([...points.longitudes]).toEqual([11.3, NaN, 2, -180, NaN]);
  });

  it('Given blocks of more points and of less, When they are read, Then nothing of the first is left in the second', () => {
    const many = Array.from({ length: 200 }, (_, index) => ({ id: index + 1, latitude: 10, tags: { name: 'Uno' } }));

    expect(readAll([blockOfPoints(...many), blockOfPoints(bar)]).map(({ position }) => position.latitude)).toEqual([
      -33.4488897,
    ]);
  });

  it('Given a long block between two short ones, When they are read, Then each point is where it is', () => {
    const points = sought(3, 150, 210, 212);
    const line = (from: number, count: number): Buffer => {
      return blockOfPoints(
        ...Array.from({ length: count }, (_, index) => ({ id: from + index, latitude: index, tags: bar.tags })),
      );
    };
    const places = readAll([line(1, 5), line(10, 200), line(210, 3)], points);

    expect(places.map(({ position }) => position.latitude)).toEqual([
      ...Array.from({ length: 5 }, (_, index) => index),
      ...Array.from({ length: 200 }, (_, index) => index),
      ...Array.from({ length: 3 }, (_, index) => index),
    ]);
    expect([...points.latitudes]).toEqual([2, 140, 0, 2]);
  });

  it('Given steps that are ten times longer, When a point is read, Then it is ten times farther', () => {
    const block = dataOf({ points: [{ ...bar, latitude: 4, longitude: 2 }] }, plainField(17, 1000));

    expect(readAll([block])[0]?.position).toEqual({ latitude: 40, longitude: 20 });
  });

  it.each([
    { what: 'a block that comes twice', blocks: [blockOfPoints(bar), blockOfPoints(bar)] },
    { what: 'a block out of its order', blocks: [blockOfPoints(bar), blockOfPoints({ id: 3 })] },
    {
      what: 'a point without a latitude',
      blocks: [
        dataOf(
          {},
          field(
            2,
            field(
              2,
              field(1, deltasIn([1, 2])),
              field(5, field(2, deltasIn([1, 1]))),
              field(8, deltasIn([1])),
              field(9, deltasIn([1, 1])),
            ),
          ),
        ),
      ],
    },
  ])('Given $what, When it is read, Then the map is not whole, or not in order', ({ blocks }) => {
    expect(() => readAll(blocks)).toThrow('The points of the map are not whole, or not in order');
  });

  it('Given a list of points with nothing in it, When it is read among others, Then it changes nothing', () => {
    const empty = dataOf({}, field(2, field(2, field(1))));

    expect(readAll([empty, blockOfPoints(bar), empty, blockOfPoints({ ...bar, id: 9_876_543_211 })])).toHaveLength(2);
  });

  it.each([
    { what: 'one by one', group: [field(1, plainField(1, 7), field(2, numbersIn([1])))] },
    { what: 'in two lists', group: [field(2, field(1)), field(2, field(1))] },
  ])('Given points that are written $what, When they are read, Then it says that it cannot', ({ group }) => {
    expect(() => readAll([dataOf({}, field(2, ...group))])).toThrow('written in a way that this program cannot read');
  });
});
