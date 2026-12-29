import { describe, expect, it } from 'vitest';
import { inLanes } from '../../src/helpers/in-lanes.helper.ts';

describe('inLanes', () => {
  it('Given more items than lanes, When they are worked on, Then so many at a time are, and the results are in order', async () => {
    let now = 0;
    let most = 0;
    const work = async (item: number): Promise<number> => {
      now += 1;
      most = Math.max(most, now);

      // The first ones take longer than the others.
      for (let turn = item; turn < 5; turn += 1) {
        await Promise.resolve();
      }

      now -= 1;

      return item * 10;
    };

    await expect(inLanes([1, 2, 3, 4, 5], 2, work)).resolves.toEqual([10, 20, 30, 40, 50]);
    expect(most).toBe(2);
  });

  it('Given nothing to do, When it is done, Then there is nothing', async () => {
    await expect(inLanes([], 3, () => Promise.resolve(1))).resolves.toEqual([]);
  });

  it('Given an item that goes wrong, When they are worked on, Then it is told and nobody begins another one', async () => {
    const begun: number[] = [];
    const work = async (item: number): Promise<number> => {
      begun.push(item);
      await Promise.resolve();

      if (item === 2) {
        throw new Error('no');
      }

      return item;
    };

    await expect(inLanes([1, 2, 3, 4, 5, 6, 7, 8], 2, work)).rejects.toThrow('no');
    // Whoever would go on has the time to.
    await new Promise(resolve => setImmediate(resolve));

    expect(begun).toEqual([1, 2, 3]);
  });
});
