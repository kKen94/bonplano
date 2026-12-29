import { describe, expect, it, vi } from 'vitest';
import { makeStays } from '../../src/helpers/make-stays.helper.ts';
import type { CityFacts } from '../../src/models/city-facts.model.ts';
import type { MadeStays } from '../../src/models/made-stays.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { BEDS_AREA, facts } from '../fixtures/city.fixture.ts';
import { bedRow, bedsPage, bedsTable, TABLE_DATE, tax } from '../fixtures/listing.fixture.ts';

/** Sixty beds at 107 a night, of which seven are for the city: they are enough to tell what the tax is. */
const BEDS = bedsTable(
  ...Array.from({ length: 60 }, (_, index) =>
    bedRow({
      id: index.toString(),
      latitude: '45',
      longitude: '9',
      price: '$107.00',
      price_quote_raw: '{"quote":{"taxes":"21.00"}}',
    }),
  ),
);

function make(changes: Partial<CityFacts> = {}): Promise<MadeStays> {
  const readPage = vi.fn<Reader['readPage']>().mockResolvedValue(bedsPage([BEDS_AREA, TABLE_DATE]));
  const readData = vi.fn<Reader['readData']>().mockResolvedValue(BEDS);

  return makeStays({ readData, readPage }, facts(changes));
}

describe('makeStays', () => {
  it('Given a city whose tax nobody has written, When its beds are listed, Then it is the one in their prices', async () => {
    const { attribution, charges, problems, stays } = await make();

    expect(attribution).toMatchObject({ by: 'Inside Airbnb', date: TABLE_DATE });
    expect(charges).toMatchObject([{ rates: [{ fixed: 7 }], estimated: true, date: TABLE_DATE }]);
    expect(new Set(stays.map(({ price }) => price))).toEqual(new Set([100]));
    expect(problems).toEqual([]);
  });

  it('Given a tax written by hand, When the beds ask another, Then it is the one that counts, and somebody is told', async () => {
    const stayCharges = [tax({ fixed: 5 })];
    const { charges, problems, stays } = await make({ stayCharges });

    expect(charges).toBe(stayCharges);
    expect(stays[0]?.price).toBe(102);
    expect(problems).toEqual(['the tourist tax is 5.00 a night in city.json, and 7.00 in the prices of the beds']);
  });

  it('Given a city that nobody publishes the beds of, When they are listed, Then there is none, and nobody is asked', async () => {
    const readPage = vi.fn<Reader['readPage']>();
    const stayCharges = [tax({ fixed: 5 })];
    const reader = { readData: vi.fn<Reader['readData']>(), readPage };
    const none = { attribution: null, stays: [], problems: [] };

    await expect(makeStays(reader, facts({ bedsArea: null }))).resolves.toEqual({ ...none, charges: null });
    await expect(makeStays(reader, facts({ bedsArea: null, stayCharges }))).resolves.toEqual({
      ...none,
      charges: stayCharges,
    });
    expect(readPage).not.toHaveBeenCalled();
  });
});
