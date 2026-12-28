import { setTimeout as wait } from 'node:timers/promises';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { askReports, findDatabase } from '../../src/helpers/reports.helper.ts';
import type { ReportsDatabase } from '../../src/models/reports-database.model.ts';
import { TODAY } from '../fixtures/city.fixture.ts';
import { newId } from '../fixtures/report.fixture.ts';

vi.mock('node:timers/promises', async () => {
  const { waitNoTime } = await import('../fixtures/waits.fixture.ts');

  return { setTimeout: waitNoTime };
});

const DATABASE: ReportsDatabase = { account: 'an-account', database: 'a-database', key: 'a-key' };

type Row = Readonly<Record<string, unknown>>;

/** A report as the database has it. */
function row(n: number, about: object, changes: Row = {}): Row {
  return { day: TODAY, n, id: newId(), kind: 'gem', city: 'a-city', about: JSON.stringify(about), ...changes };
}

function answer(rows: readonly Row[]): Response {
  return Response.json({ success: true, errors: [], result: [{ success: true, results: rows }] });
}

describe('findDatabase', () => {
  it('Given all that it takes, When the settings are read, Then the reports can be read', () => {
    const settings = { REPORTS_ACCOUNT: 'an-account', REPORTS_DATABASE: 'a-database', REPORTS_KEY: 'a-key' };

    expect(findDatabase(settings)).toEqual(DATABASE);
  });

  // GitHub gives a secret that nobody has written as an empty text.
  it.each([{}, { REPORTS_ACCOUNT: '', REPORTS_DATABASE: '', REPORTS_KEY: '' }])(
    'Given no settings (%j), When they are read, Then there are no reports to read',
    settings => {
      expect(findDatabase(settings)).toBeNull();
    },
  );

  it('Given only some of them, When they are read, Then it says which ones are missing, and never what the others are', () => {
    expect(() => findDatabase({ REPORTS_ACCOUNT: ' ', REPORTS_KEY: 'a-key' })).toThrow(
      /^The reports cannot be read without REPORTS_ACCOUNT and REPORTS_DATABASE\.$/,
    );
  });
});

describe('askReports', () => {
  const ask = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', ask);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** What was asked to the database, each time. */
  function asked(): { sql: string; params: string[] }[] {
    return ask.mock.calls.map(
      ([, options]) => JSON.parse(options?.body as string) as { sql: string; params: string[] },
    );
  }

  it('Given some reports, When they are asked, Then each comes with its day', async () => {
    const gem = row(1, { place: 'n1', purposes: ['pizza'] }, { day: '2026-12-20' });
    const closure = row(1, { place: 'n1', date: TODAY, at: 1200 }, { kind: 'closure' });
    ask.mockResolvedValueOnce(answer([gem, closure]));

    await expect(askReports(DATABASE, TODAY)).resolves.toEqual([
      { day: '2026-12-20', report: { kind: 'gem', id: gem['id'], city: 'a-city', place: 'n1', purposes: ['pizza'] } },
      {
        day: TODAY,
        report: { kind: 'closure', id: closure['id'], city: 'a-city', place: 'n1', date: TODAY, at: 1200 },
      },
    ]);

    const [[url, options] = []] = ask.mock.calls;

    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/an-account/d1/database/a-database/query');
    expect(options?.method).toBe('POST');
    expect(options?.headers).toMatchObject({ Authorization: 'Bearer a-key' });
  });

  it('Given the words that somebody wrote, When the reports are asked, Then they stay in the database', async () => {
    ask.mockResolvedValueOnce(answer([]));

    await askReports(DATABASE, TODAY);

    expect(asked()[0]?.sql).toContain(
      "CASE kind WHEN 'missing' THEN json_replace(about, '$.name', '…', '$.street', '…') ELSE about END",
    );
  });

  it('Given more reports than an answer can have, When they are asked, Then it goes on from the last one', async () => {
    const about = { place: 'n1', purposes: ['bar'] };
    const first = Array.from({ length: 5000 }, (_, index) => row(index + 1, about));
    ask.mockResolvedValueOnce(answer(first)).mockResolvedValueOnce(answer([row(5001, about)]));

    await expect(askReports(DATABASE, TODAY)).resolves.toHaveLength(5001);
    expect(asked().map(({ params }) => params)).toEqual([
      ['', '0'],
      [TODAY, '5000'],
    ]);
  });

  it('Given something that is not a report, or that should not be there any more, When they are asked, Then it is left out', async () => {
    const about = { place: 'n1', purposes: ['bar'] };
    ask.mockResolvedValueOnce(
      answer([
        row(1, { place: 'n1', purposes: ['parking'] }),
        row(1, about, { day: '2024-12-26' }),
        row(1, about, { day: '2024-12-27' }),
      ]),
    );

    await expect(askReports(DATABASE, TODAY)).resolves.toMatchObject([{ day: '2024-12-27' }]);
  });

  it('Given a database that is busy, When it is asked, Then it is asked again, each time after a longer wait', async () => {
    ask
      .mockResolvedValueOnce(new Response('busy', { status: 503 }))
      .mockRejectedValueOnce(new Error('no route'))
      .mockResolvedValueOnce(answer([]));

    await expect(askReports(DATABASE, TODAY)).resolves.toEqual([]);
    expect(vi.mocked(wait).mock.calls).toEqual([[1000], [10_000], [20_000]]);
  });

  it('Given a key that is not good, When the reports are asked, Then nothing is made as if there were none', async () => {
    ask.mockImplementation(() =>
      Promise.resolve(
        Response.json({ success: false, errors: [{ message: 'Authentication error' }] }, { status: 403 }),
      ),
    );

    await expect(askReports(DATABASE, TODAY)).rejects.toThrow('The reports cannot be read: it answers 403.');
    expect(ask).toHaveBeenCalledOnce();
  });

  it('Given an answer that is not of the database, When the reports are asked, Then it is not an empty list', async () => {
    ask.mockImplementation(() => Promise.resolve(Response.json({ success: true, result: [] })));

    await expect(askReports(DATABASE, TODAY)).rejects.toThrow('The reports cannot be read: its answer is not whole.');
  });
});
