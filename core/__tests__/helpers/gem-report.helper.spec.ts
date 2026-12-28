import { describe, expect, it } from 'vitest';
import { gemReportsWeight } from '../../src/helpers/gem-report.helper.ts';
import { HALF_LIFE_AGO, TODAY, gemReportsBy } from '../fixtures/evidence.fixture.ts';

describe('gemReportsWeight', () => {
  it.each([
    ['nobody', [], 0],
    ['one person', gemReportsBy(1), 0.2],
    ['one person, four years and a half ago', [{ date: HALF_LIFE_AGO }], 0.117],
    ['three people', gemReportsBy(3), 0.4],
    ['seven people', gemReportsBy(7), 0.6],
    ['a thousand people, who count as seven', gemReportsBy(1000), 0.6],
  ])(
    'Given a place reported by %s, When the reports are weighed, Then they count as expected',
    (_, reports, expected) => {
      expect(gemReportsWeight(reports, TODAY)).toBeCloseTo(expected, 3);
    },
  );
});
