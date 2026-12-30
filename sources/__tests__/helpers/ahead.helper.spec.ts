import { describe, expect, it } from 'vitest';
import { ahead } from '../../src/helpers/ahead.helper.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';

/** Work that ends only when somebody says so. */
function createWork(): {
  readonly work: (item: number) => Promise<string>;
  readonly begun: number[];
  readonly end: (item: number) => void;
} {
  const begun: number[] = [];
  const ends = new Map<number, () => void>();

  return {
    begun,
    work: item => {
      begun.push(item);

      return new Promise(resolve => {
        ends.set(item, () => {
          resolve(`done ${item}`);
        });
      });
    },
    end: item => ends.get(item)?.(),
  };
}

const nextTurn = (): Promise<void> => new Promise(resolve => setImmediate(resolve));

describe('ahead', () => {
  it('Given work on many items, When one waits for the first, Then only so many have begun', async () => {
    const { begun, end, work } = createWork();
    const results = ahead([1, 2, 3, 4, 5], 3, work);
    const first = results.next();

    await nextTurn();
    expect(begun).toEqual([1, 2, 3]);

    end(1);
    await expect(first).resolves.toEqual({ value: 'done 1', done: false });

    const second = results.next();

    await nextTurn();
    expect(begun).toEqual([1, 2, 3, 4]);

    end(2);
    await expect(second).resolves.toEqual({ value: 'done 2', done: false });
  });

  it('Given work that ends in another order, When the results are read, Then they are in the order of the items', async () => {
    const waits = [30, 1, 15, 5];
    const results = ahead(waits, 4, wait => new Promise<number>(resolve => setTimeout(resolve, wait, wait)));

    await expect(allOf(results)).resolves.toEqual(waits);
  });

  it('Given items that come a bit at a time, When there are none, Then there is no result', async () => {
    await expect(allOf(ahead([], 3, () => Promise.resolve(1)))).resolves.toEqual([]);
  });

  it('Given two that go wrong, When the results are read, Then whoever reads them knows of the first', async () => {
    const results = ahead([1, 2, 3], 3, item =>
      item === 1 ? Promise.resolve(1) : Promise.reject(new Error(`no ${item}`)),
    );

    await expect(allOf(results)).rejects.toThrow('no 2');
  });
});
