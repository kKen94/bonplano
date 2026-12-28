import { describe, expect, it, vi } from 'vitest';
import { readAgenda } from '../../src/helpers/agenda.helper.ts';
import type { EventRecord } from '../../src/models/event-record.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { eventHtml, eventRecord } from '../fixtures/agenda.fixture.ts';
import { TODAY } from '../fixtures/city.fixture.ts';

const TABLE = 'https://agenda.example/table';
const DAYS = { first: TODAY, last: '2027-02-25' };

/** Whatever answers with some events, and with the page that each one has. */
function readerOf(records: readonly EventRecord[], pageAt: (url: string) => Promise<string | null>): Reader {
  return {
    readData: vi.fn<Reader['readData']>().mockResolvedValue(Buffer.from(JSON.stringify(records))),
    readPage: vi.fn<Reader['readPage']>(pageAt),
  };
}

function events(count: number): EventRecord[] {
  return Array.from({ length: count }, (_, index) => eventRecord((index + 1).toString()));
}

describe('readAgenda', () => {
  it('Given some days, When the agenda is read, Then it asks for what is on in them, one day long or many', async () => {
    const reader = readerOf([], () => Promise.resolve(null));

    await readAgenda(reader, TABLE, DAYS);

    const url = new URL(vi.mocked(reader.readData).mock.calls[0]?.[0] ?? '');

    expect(url.origin + url.pathname).toBe(TABLE);
    expect(url.searchParams.get('where')).toBe(
      "start <= date'2027-02-25' and (end >= date'2026-12-27' or (end is null and start >= date'2026-12-27'))",
    );
  });

  it.each([
    ['[]', true],
    ['{"error_code":"QuotaExceeded"}', false],
    ['<html>Come back later</html>', false],
  ])('Given the answer %s, When it arrives, Then whether it is a table is %s', async (answer, expected) => {
    const reader = readerOf([], () => Promise.resolve(null));

    await readAgenda(reader, TABLE, DAYS);

    expect(vi.mocked(reader.readData).mock.calls[0]?.[1].isWhole?.(Buffer.from(answer))).toBe(expected);
  });

  it('Given events of this week and of next month, When they are read, Then the pages of the first are read every night', async () => {
    const starts = ['2026-11-02', TODAY, '2027-01-03', '2027-01-04', '2027-02-20'];
    const records = starts.map((start, index) => eventRecord(index.toString(), { start, end: '2027-02-20' }));
    const reader = readerOf(records, () => Promise.resolve(eventHtml()));

    await readAgenda(reader, TABLE, DAYS);

    expect(vi.mocked(reader.readPage).mock.calls.map(([, { days }]) => days)).toEqual([0.5, 0.5, 0.5, 7, 7]);
  });

  it('Given a page that is not there, When the agenda is read, Then somebody has to look at it', async () => {
    const records = events(2);
    const reader = readerOf(records, url => {
      return Promise.resolve(url.endsWith('/1') ? eventHtml('Ingresso 12 €') : null);
    });

    await expect(readAgenda(reader, TABLE, DAYS)).resolves.toMatchObject({
      found: [{ record: records[0], page: { price: 12, venue: 'The Hall' } }],
      problems: ['Event 2: its page cannot be read, https://agenda.example/events/2'],
    });
  });

  it('Given five pages that are broken for good, When the agenda is read, Then the others are there', async () => {
    const reader = readerOf(events(7), url => {
      return Number(url.at(-1)) <= 5 ? Promise.reject(new Error('it answers 500')) : Promise.resolve(eventHtml());
    });
    const { found, problems } = await readAgenda(reader, TABLE, DAYS);

    expect([found.length, problems.length]).toEqual([2, 5]);
  });

  it('Given a site that is broken, When the agenda is read, Then the program stops, and does not try them all', async () => {
    const reader = readerOf(events(9), () => Promise.reject(new Error('it answers 500')));

    await expect(readAgenda(reader, TABLE, DAYS)).rejects.toThrow('it answers 500');
    expect(reader.readPage).toHaveBeenCalledTimes(6);
  });
});
