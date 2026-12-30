import { describe, expect, it } from 'vitest';
import { kindOf, openBlock, sieveOf, textAt } from '../../src/helpers/map-block.helper.ts';
import { dataOf, plainField } from '../fixtures/world-map.fixture.ts';

describe('sieveOf', () => {
  it('Given tags that can have the same value, When the sieve is made, Then the value has the bits of both', () => {
    const { keys, values } = sieveOf({ amenity: 'bar|theatre', building: 'theatre' });

    expect(Object.fromEntries(keys)).toEqual({ name: 1, amenity: 2, building: 4 });
    expect(Object.fromEntries(values)).toEqual({ bar: 2, theatre: 6 });
  });
});

describe('openBlock', () => {
  const sieve = sieveOf({ amenity: 'bar' });

  it('Given a block, When it is opened, Then its texts are there, and the ones that are looked for have their bits', () => {
    const points = [{ id: 1, tags: { name: 'Caffè dell’Orologio', amenity: 'bar' } }];
    const block = openBlock(dataOf({ points }), sieve);

    expect([1, 2, 3, 4].map(index => textAt(block, index))).toEqual(['name', 'Caffè dell’Orologio', 'amenity', 'bar']);
    expect([...block.keys]).toEqual([0, 1, 0, 2, 0]);
    expect([...block.values]).toEqual([0, 0, 0, 0, 2]);
  });

  it('Given a block with a group of each kind, When it is opened, Then each is of its kind, in their order', () => {
    const data = dataOf({ points: [{ id: 1 }], lines: [{ id: 2, points: [1] }], groups: [{ id: 3, members: [] }] });
    const block = openBlock(data, sieve);

    // The keys that the format gives them: the numbers of the fields are 2, 3 and 4.
    expect(block.groups.map(group => kindOf(block, group))).toEqual([18, 26, 34]);
  });

  it('Given a block that says how long its steps are, When it is opened, Then they are those, or else the usual ones', () => {
    const steps = [
      plainField(17, 1000),
      plainField(18, 60_000),
      plainField(19, 0),
      plainField(20, 0),
      plainField(30, 7),
    ];

    expect(openBlock(dataOf({}, ...steps), sieve)).toMatchObject({ degrees: 1000, milliseconds: 60_000 });
    expect(openBlock(dataOf({}), sieve)).toMatchObject({ degrees: 100, milliseconds: 1000, groups: [] });
  });

  it.each([{ number: 19 }, { number: 20 }])(
    'Given degrees that begin elsewhere, When it is opened, Then it stops',
    ({ number }) => {
      expect(() => openBlock(dataOf({}, plainField(number, 5)), sieve)).toThrow(
        'counts its degrees from a point of its own',
      );
    },
  );

  it('Given a block with nothing in it, When it is opened, Then there is nothing', () => {
    expect(openBlock(Buffer.alloc(0), sieve).groups).toEqual([]);
  });
});
