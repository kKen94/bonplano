import { describe, expect, it } from 'vitest';
import { leftover } from '../../src/helpers/leftover.helper.ts';

describe('leftover', () => {
  it.each([
    [200, 200, 'none'],
    [200, 180, 'none'],
    [200, 179, 'little'],
    [200, 161, 'little'],
    [200, 160, 'some'],
    [200, 111, 'some'],
    [200, 110, 'much'],
    [200, 0, 'much'],
  ])('Given a budget of %d, When the evening costs %d, Then what is left is: %s', (budget, total, expected) => {
    expect(leftover(budget, total)).toBe(expected);
  });
});
