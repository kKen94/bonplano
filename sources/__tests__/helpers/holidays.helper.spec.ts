import { describe, expect, it, vi } from 'vitest';
import { askHolidays } from '../../src/helpers/holidays.helper.ts';
import type { Holiday } from '../../src/models/holiday.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { TODAY } from '../fixtures/city.fixture.ts';

function holiday(date: string, changes: Partial<Holiday> = {}): Holiday {
  return { date, nationalHoliday: true, subdivisionCodes: null, holidayTypes: ['Public'], ...changes };
}

/** A service that knows, for each year, Christmas, Easter Monday and what else it is told. */
function serviceWith(others: (year: string) => readonly Holiday[] = () => []): Reader['readData'] {
  const easter: Readonly<Record<string, string>> = { '2026': '04-06', '2027': '03-29', '2028': '04-17' };

  return vi.fn((url: string) => {
    const year = url.slice(-4);
    const days = [holiday(`${year}-12-25`), holiday(`${year}-${easter[year] ?? '04-02'}`), ...others(year)];

    return Promise.resolve(Buffer.from(JSON.stringify(days)));
  });
}

describe('askHolidays', () => {
  it('Given the holidays of a country, When they are written, Then the ones of every year are there once', async () => {
    const readData = serviceWith();

    await expect(askHolidays({ readData }, 'IT', [], TODAY)).resolves.toEqual({
      // The Easter Monday of this year is over.
      dates: ['12-25', '2027-03-29', '2028-04-17', '2029-04-02', '2030-04-02', '2031-04-02'],
      until: '2031-12-31',
      url: 'https://nagerholidays.com/api/v4/Holidays/IT/2027',
      date: TODAY,
    });
    expect(readData).toHaveBeenCalledTimes(6);
  });

  it('Given holidays of a part of the country, When they are written, Then only the ones of that city are', async () => {
    const readData = serviceWith(year => [
      holiday(`${year}-06-24`, { nationalHoliday: false, subdivisionCodes: ['ES-CT', 'ES-VC'] }),
      holiday(`${year}-02-28`, { nationalHoliday: false, subdivisionCodes: ['ES-AN'] }),
      holiday(`${year}-10-31`, { holidayTypes: ['School'] }),
      holiday(`${year}-11-02`, { nationalHoliday: false }),
    ]);
    const { dates } = await askHolidays({ readData }, 'ES', ['ES-B', 'ES-CT'], TODAY);

    expect(dates.filter(date => date.length === 5)).toEqual(['06-24', '12-25']);
  });

  it('Given a holiday that begins in some years, When it is written, Then it is not there before', async () => {
    const readData = serviceWith(year => (year < '2030' ? [] : [holiday(`${year}-10-04`)]));
    const { dates } = await askHolidays({ readData }, 'IT', [], TODAY);

    expect(dates).toContain('2030-10-04');
    expect(dates).not.toContain('10-04');
  });

  it('Given a page that is not a list, When it is checked, Then it is asked again', async () => {
    const readData = vi.fn<Reader['readData']>(serviceWith());

    await askHolidays({ readData }, 'IT', [], TODAY);

    const { isWhole } = readData.mock.calls[0]?.[1] ?? {};

    expect(isWhole?.(Buffer.from('[]'))).toBe(true);
    expect(isWhole?.(Buffer.from('<html>We are busy.</html>'))).toBe(false);
  });
});
