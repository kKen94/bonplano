import { numberAt } from './number-at.helper.ts';

/** Puts some numbers in order, each once. */
export function sortedOnce(numbers: readonly number[]): Float64Array {
  const sorted = Float64Array.from(numbers).sort();

  return sorted.filter((number, index) => number !== sorted[index - 1]);
}

/**
 * Finds a number among some that are in order, by halving where it can be.
 *
 * @param count how many of them count: the room they are in can be larger.
 * @returns its index, or -1 when it is not there.
 */
export function indexIn(sorted: Float64Array, number: number, count: number = sorted.length): number {
  let from = 0;
  let to = count;

  while (from < to) {
    const middle = (from + to) >>> 1;

    if (numberAt(sorted, middle) < number) {
      from = middle + 1;
    } else {
      to = middle;
    }
  }

  return from < count && sorted[from] === number ? from : -1;
}

/** Tells whether each of some numbers is among others, when both come in order: it goes along the two together. */
export function createFollower(sorted: Float64Array): (number: number) => boolean {
  let next = 0;

  return number => {
    while (numberAt(sorted, next) < number) {
      next += 1;
    }

    return sorted[next] === number;
  };
}
