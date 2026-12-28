import { describe, expect, it, vi } from 'vitest';
import { askBeds } from '../../src/helpers/beds.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { BEDS_AREA } from '../fixtures/city.fixture.ts';
import { bedRow, bedsPage, bedsTable, bedsTableUrl, TABLE_DATE } from '../fixtures/listing.fixture.ts';

describe('askBeds', () => {
  it('Given the tables of a city, When its beds are asked, Then they are the ones of the newest that have a price', async () => {
    const readPage = vi.fn<Reader['readPage']>().mockResolvedValue(bedsPage([BEDS_AREA, TABLE_DATE]));
    const readData = vi
      .fn<Reader['readData']>()
      .mockResolvedValue(bedsTable(bedRow({ id: '1' }), bedRow({ id: '2', price: '' })));

    await expect(askBeds({ readData, readPage }, BEDS_AREA)).resolves.toMatchObject({
      listings: [{ id: 'airbnb-1' }],
      date: TABLE_DATE,
    });
    expect(readPage.mock.calls[0]?.[0]).toBe('https://insideairbnb.com/get-the-data/');
    expect(readData.mock.calls[0]?.[0]).toBe(bedsTableUrl(BEDS_AREA, TABLE_DATE));
  });

  it.each([
    ['that lists other cities', bedsPage(['a-country/a-region/another-city', TABLE_DATE])],
    ['that programs may not open any more', null],
  ])('Given a page %s, When the beds are asked, Then the program says what it was looking for', async (_, page) => {
    const readPage = vi.fn<Reader['readPage']>().mockResolvedValue(page);

    await expect(askBeds({ readData: vi.fn<Reader['readData']>(), readPage }, BEDS_AREA)).rejects.toThrow(
      'https://insideairbnb.com/get-the-data/ has no table for a-country/a-region/a-city.',
    );
  });
});
