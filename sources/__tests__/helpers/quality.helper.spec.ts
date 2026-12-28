import { describe, expect, it } from 'vitest';
import { qualityAmong } from '../../src/helpers/quality.helper.ts';

describe('qualityAmong', () => {
  it.each([
    ['one alone', [0.3], [50]],
    ['three in a row', [0.1, 0.9, 0.3], [17, 83, 50]],
    ['two that are the same', [0.5, 0.1, 0.5, 0.9], [50, 13, 50, 88]],
    ['none', [], []],
  ])('Given %s, When they are put on a scale, Then each has how many it is better than', (_, scores, expected) => {
    expect(scores.map(qualityAmong(scores))).toEqual(expected);
  });
});
