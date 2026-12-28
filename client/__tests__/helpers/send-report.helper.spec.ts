import type { Report } from 'core';
import { PATIENCE } from '@/constants/fetching';
import { sendReport } from '@/helpers/send-report.helper';
import { serveNothing } from '../fixtures/site.fixture';

const REPORT: Report = { kind: 'city', id: '11111111-1111-4111-8111-111111111111', city: 'n2' };

/** Answers in the place of the api, or of whoever is in between. */
function answer(status: number, said: unknown): jest.SpiedFunction<typeof fetch> {
  return jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: status < 300,
    status,
    json: () => (said === 'a page' ? Promise.reject(new SyntaxError('Not JSON.')) : Promise.resolve(said)),
  } as Response);
}

describe('sending a report', () => {
  it('Given a report, When it is sent, Then it says only what it is about, and gets there even if the page closes', async () => {
    const site = answer(200, { received: true });

    expect(await sendReport(REPORT)).toBe('received');
    expect(site).toHaveBeenCalledWith('/api/reports', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(REPORT),
      keepalive: true,
      signal: expect.any(AbortSignal) as AbortSignal,
    });
  });

  it.each([
    [400, { error: 'invalid' }, 'refused'],
    [413, { error: 'too-long' }, 'refused'],
    [429, { error: 'too-many' }, 'later'],
    [503, { error: 'full' }, 'later'],
    [404, { error: 'unknown' }, 'later'],
    // Somebody in between, and not the api.
    [200, 'a page', 'later'],
    [200, { welcome: true }, 'later'],
    [200, null, 'later'],
    [403, null, 'later'],
    [400, { reason: 'Log in first.' }, 'later'],
  ])('Given an answer of %i that says %j, When it is read, Then it is: %s', async (status, said, expected) => {
    answer(status, said);

    expect(await sendReport(REPORT)).toBe(expected);
  });

  it('Given no connection, When it is sent, Then it is for later', async () => {
    serveNothing();

    expect(await sendReport(REPORT)).toBe('later');
  });

  it('Given an api that never answers, When it has waited enough, Then it is for later', async () => {
    jest.useFakeTimers();
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      (_, options) =>
        new Promise((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () => {
            reject(new Error('It was given up.'));
          });
        }),
    );
    const outcome = sendReport(REPORT);

    jest.advanceTimersByTime(PATIENCE);

    expect(await outcome).toBe('later');
  });
});
