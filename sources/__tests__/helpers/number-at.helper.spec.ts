import { describe, expect, it } from 'vitest';
import { numberAt } from '../../src/helpers/number-at.helper.ts';

describe('numberAt', () => {
  it('Given a list of numbers, When one beyond its end is read, Then it is not a zero', () => {
    expect([-1, 0, 1, 2].map(index => numberAt(Float64Array.from([7, 0]), index))).toEqual([NaN, 7, 0, NaN]);
  });
});
