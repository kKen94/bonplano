import type { Agreed } from '../models/agreed.model.ts';

/**
 * Finds the number on which most agree.
 *
 * @param numbers what each of them says: at least one, and more than zero.
 * @param near how near two numbers have to be to be the same: 0.03 is three in a hundred.
 */
export function mostAgreed(numbers: readonly number[], near: number): Agreed {
  const saying = (value: number): readonly number[] => numbers.filter(number => isNear(number, value, near));
  const counted = [...new Set(numbers.map(roundToHundredths))]
    .map(value => ({ value, said: saying(value).length }))
    .sort((one, other) => other.said - one.said || one.value - other.value);
  const { said, value } = counted[0] ?? { said: 0, value: NaN };

  return {
    // Among the ones that are almost the same, the one that is written most often is the right one.
    value: mostCommon(saying(value).map(roundToHundredths)),
    said,
    next: counted.find(other => Math.abs(other.value - value) > 2 * near * value)?.said ?? 0,
  };
}

/** @param share how far from `value` it can be, as a part of it. */
export function isNear(number: number, value: number, share: number): boolean {
  return Math.abs(number - value) <= share * value;
}

/** The number that is there most often, and the first of them when more than one is. */
export function mostCommon(numbers: readonly number[]): number {
  const [first] = [...Map.groupBy(numbers, number => number)].sort(([, one], [, other]) => other.length - one.length);

  return first?.[0] ?? NaN;
}

/** To the hundredth of a hundredth: a part of a price is worked out from cents, and it is never exact. */
function roundToHundredths(number: number): number {
  return Math.round(number * 10_000) / 10_000;
}
