import { describe, expect, it } from 'vitest';
import { showBase } from '../../src/helpers/base-report.helper.ts';

describe('showBase', () => {
  it('Given a base and the marks of a city, When they are shown, Then the numbers come first, and then the city', () => {
    const counts = {
      onMap: 7_700_000,
      elsewhere: 16_000_000,
      places: 9_000_000,
      confirmed: 2_500_000,
      onlyElsewhere: 1_300_000,
      files: 9500,
      bytes: 1_060_000_000,
    };
    const mark = { name: 'Laak', country: 'PH', group: 'anywhere', km: 3, eat: 10, drink: 1, alsoOut: 2, sleep: 4 };
    const page = showBase({ map: { date: '2026-12-21' }, overture: { date: '2026-12-16' } }, counts, [
      { ...mark, confirmed: 5, withHours: 6, evenings: 3, nightsOut: 0 },
    ]);

    expect(page.split('\n').filter(line => line.startsWith('| '))).toEqual([
      '| | |',
      '| --- | ---: |',
      '| On the map of 2026-12-21 | 7,700,000 |',
      '| In the list of Overture of 2026-12-16 | 16,000,000 |',
      '| In the base, without the chains and what closed | 9,000,000 |',
      '| — that both of them have | 2,500,000 |',
      '| — that only Overture has | 1,300,000 |',
      '| Files | 9,500 |',
      '| Gigabytes | 1.1 |',
      expect.stringMatching(/^\| City/),
      expect.stringMatching(/^\| ---/),
      '| Laak (PH) | 3 km | 10 | 1 | 2 | 4 | 5 | 6 | 3 | 0 |',
    ]);
  });
});
