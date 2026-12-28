import { describe, expect, it } from 'vitest';
import { newestBedsTable } from '../../src/helpers/beds-table.helper.ts';
import { BEDS_AREA } from '../fixtures/city.fixture.ts';
import { bedsPage, bedsTableUrl } from '../fixtures/listing.fixture.ts';

describe('newestBedsTable', () => {
  it.each([
    ['the newest one first', ['2026-09-19', '2026-06-20', '2025-12-21']],
    ['the newest one last', ['2025-12-21', '2026-06-20', '2026-09-19']],
  ])('Given a page with %s, When a city is looked for, Then its newest table is found', (_, dates) => {
    const page = bedsPage(...dates.map(date => [BEDS_AREA, date] as const));

    expect(newestBedsTable(page, BEDS_AREA)).toEqual({
      url: bedsTableUrl(BEDS_AREA, '2026-09-19'),
      date: '2026-09-19',
    });
  });

  it('Given newer tables of other cities, When a city is looked for, Then they are not taken for its own', () => {
    const page = bedsPage(
      ['a-country/a-region/another-city', '2026-12-01'],
      [BEDS_AREA, '2026-09-19'],
      [`${BEDS_AREA}-metro`, '2026-12-02'],
    );

    expect(newestBedsTable(page, BEDS_AREA)?.date).toBe('2026-09-19');
  });

  it('Given a page without the city, When it is looked for, Then there is no table', () => {
    expect(newestBedsTable(bedsPage(['a-country/a-region/another-city', '2026-12-01']), BEDS_AREA)).toBeNull();
  });
});
