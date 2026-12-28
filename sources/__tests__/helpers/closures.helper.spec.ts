import { describe, expect, it } from 'vitest';
import { findClosures } from '../../src/helpers/closures.helper.ts';
import { TODAY } from '../fixtures/city.fixture.ts';
import { closure, gem } from '../fixtures/report.fixture.ts';

describe('findClosures', () => {
  it('Given who found two places closed, When they are looked for, Then each has how many people, and the last day', () => {
    const reports = [
      closure('n1', '2026-12-20'),
      gem('n3'),
      closure('n2'),
      closure('n1', '2026-12-26'),
      closure('n1', '2026-12-01'),
    ];

    expect([...findClosures(reports, TODAY)]).toEqual([
      ['n1', { people: 3, last: '2026-12-26' }],
      ['n2', { people: 1, last: TODAY }],
    ]);
  });

  it.each([
    ['2026-11-27', 1],
    ['2026-11-26', 0],
  ])(
    'Given a place found closed on %s, When thirty days have passed, Then the ones that say so are %i',
    (date, count) => {
      expect(findClosures([closure('n1', date)], TODAY).size).toBe(count);
    },
  );
});
