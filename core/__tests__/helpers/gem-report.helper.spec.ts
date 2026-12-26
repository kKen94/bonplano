import { describe, expect, it } from 'vitest';
import { gemReportsWeight } from '../../src/helpers/gem-report.helper.ts';
import { HALF_LIFE_AGO, TODAY, gemReport, gemReportsBy } from '../fixtures/evidence.fixture.ts';

describe('gemReportsWeight', () => {
  it.each([
    ['nobody', [], 0],
    ['one person', gemReportsBy(1), 0.5],
    ['one person who does not say what to go there for', [gemReport({ praises: [] })], 0.292],
    ['one person, four years and a half ago', [gemReport({ date: HALF_LIFE_AGO })], 0.292],
    ['three people', gemReportsBy(3), 1],
    ['seven people', gemReportsBy(7), 1.5],
    ['fifteen people', gemReportsBy(15), 2],
    ['a hundred people, who count as fifteen', gemReportsBy(100), 2],
  ])(
    'Given a place reported by %s, When the reports are weighed, Then they count as expected',
    (_, reports, expected) => {
      expect(gemReportsWeight(reports, TODAY)).toBeCloseTo(expected, 3);
    },
  );
});
