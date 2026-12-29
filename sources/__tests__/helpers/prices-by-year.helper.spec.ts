import { describe, expect, it, vi } from 'vitest';
import { askPricesByYear } from '../../src/helpers/prices-by-year.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { TODAY } from '../fixtures/city.fixture.ts';

/** Eurostat numbers the months, and gives the ones it knows by their number. */
const TABLE = {
  value: { '0': 90, '1': 92, '3': 100.04, '4': 100.2 },
  dimension: {
    time: { category: { index: { '2024-11': 0, '2024-12': 1, '2025-01': 2, '2025-02': 3, '2025-03': 4 } } },
  },
};

describe('askPricesByYear', () => {
  it('Given the prices of each month, When they are asked for, Then each year has the mean of the ones it has', async () => {
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(Buffer.from(JSON.stringify(TABLE)));

    await expect(askPricesByYear({ readData }, 'GR', TODAY)).resolves.toEqual({
      byYear: { '2024': 91, '2025': 100.1 },
      url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table',
      date: TODAY,
    });

    const [url, options] = readData.mock.calls[0] ?? [];

    expect(url).toMatch(/&coicop18=CP1111&.*&geo=EL$/);
    expect(options?.isWhole?.(Buffer.from('{"warning":"later"}'))).toBe(false);
    expect(options?.isWhole?.(Buffer.from('<html>'))).toBe(false);
    expect(options?.isWhole?.(Buffer.from(JSON.stringify(TABLE)))).toBe(true);
  });
});
