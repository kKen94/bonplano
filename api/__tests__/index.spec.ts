import { createScheduledController } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import type { Report } from 'core';
import { describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { gem, idOf, send, SITE } from './fixtures/request.fixture.ts';

/** Everything that is kept, without the day. */
async function kept(): Promise<unknown[]> {
  const { results } = await env.DB.prepare('SELECT n, id, kind, city, about FROM reports ORDER BY day, n').run();

  return results;
}

describe('POST /api/reports', () => {
  it.each<[Report, object]>([
    [gem(), { place: 'n7', purposes: ['restaurant'] }],
    [
      { kind: 'missing', id: idOf(1), city: 'sampletown', name: 'Bar Uno', street: 'Via Roma 1', purposes: ['bar'] },
      { name: 'Bar Uno', street: 'Via Roma 1', purposes: ['bar'] },
    ],
    [
      {
        kind: 'closure',
        id: idOf(1),
        city: 'sampletown',
        place: 'n7',
        date: new Date().toISOString().slice(0, 10),
        at: 1200,
      },
      { place: 'n7', date: new Date().toISOString().slice(0, 10), at: 1200 },
    ],
    [{ kind: 'city', id: idOf(1), city: 'n42' }, {}],
  ])('Given %j, When it arrives, Then it is kept with the day, and nothing says who sent it', async (report, about) => {
    const answer = await send(report);

    expect(answer.status).toBe(200);
    await expect(answer.json()).resolves.toEqual({ received: true });

    const { results } = await env.DB.prepare('SELECT * FROM reports').run();

    expect(results).toEqual([
      {
        day: new Date().toISOString().slice(0, 10),
        n: 1,
        id: report.id,
        kind: report.kind,
        city: report.city,
        about: JSON.stringify(about),
      },
    ]);
  });

  it('Given a report that was already sent, When it comes again, Then it counts once, and the phone can forget it', async () => {
    await send(gem());

    const again = await send(gem());

    expect(again.status).toBe(200);
    await expect(again.json()).resolves.toEqual({ received: true });
    await expect(kept()).resolves.toHaveLength(1);
  });

  it('Given two reports, When they arrive one after the other, Then each has its own place in the day', async () => {
    await send(gem(1));
    await send(gem(2));

    await expect(kept()).resolves.toMatchObject([
      { n: 1, id: idOf(1) },
      { n: 2, id: idOf(2) },
    ]);
  });

  it.each([
    ['what is not JSON', '{"kind":'],
    ['nothing', ''],
    ['a report that makes no sense', gem(1, { purposes: [] })],
    ['something of another kind', { kind: 'praise', id: idOf(1), city: 'sampletown' }],
  ])('Given %s, When it arrives, Then it is refused for good', async (_, body) => {
    const answer = await send(body);

    expect(answer.status).toBe(400);
    await expect(answer.json()).resolves.toEqual({ error: 'invalid' });
    await expect(kept()).resolves.toEqual([]);
  });

  it('Given more than a report can be, When it arrives, Then nobody reads it to the end', async () => {
    const answer = await send({ ...gem(), more: 'a'.repeat(2000) });

    expect(answer.status).toBe(413);
    await expect(answer.json()).resolves.toEqual({ error: 'too-long' });
    await expect(kept()).resolves.toEqual([]);
  });

  it.each(['https://another-site.example', 'null'])(
    'Given a page of another site (%s), When it sends a report in the name of who visits it, Then it is refused',
    async origin => {
      const answer = await send(gem(), { headers: { origin } });

      expect(answer.status).toBe(403);
      await expect(answer.json()).resolves.toEqual({ error: 'another-site' });
      expect(answer.headers.has('access-control-allow-origin')).toBe(false);
      await expect(kept()).resolves.toEqual([]);
    },
  );

  it('Given a page of our own site, When it sends a report, Then it is kept', async () => {
    const answer = await send(gem(), {
      headers: { origin: SITE, 'content-type': 'application/json; charset=utf-8' },
    });

    expect(answer.status).toBe(200);
  });

  it('Given what a form of any page can send, When it arrives, Then it is refused', async () => {
    const answer = await send(gem(), { headers: { 'content-type': 'text/plain' } });

    expect(answer.status).toBe(415);
    await expect(answer.json()).resolves.toEqual({ error: 'not-json' });
  });

  it('Given an address that sends too much, When a minute has not passed, Then it has to wait, and the others do not', async () => {
    const statuses: number[] = [];

    for (let n = 1; n <= 11; n += 1) {
      statuses.push((await send(gem(n), { address: '192.0.2.2' })).status);
    }

    expect(statuses).toEqual([...Array.from({ length: 10 }, () => 200), 429]);

    const refused = await send(gem(11), { address: '192.0.2.2' });

    expect(refused.headers.get('retry-after')).toBe('60');
    await expect(refused.json()).resolves.toEqual({ error: 'too-many' });
    expect((await send(gem(11), { address: '192.0.2.3' })).status).toBe(200);
  });

  it('Given a machine where the api is tried, When nobody says the address, Then the report is kept all the same', async () => {
    expect((await send(gem(), { address: null })).status).toBe(200);
  });

  it('Given a day with as many reports as it can have, When one more arrives, Then it can come back tomorrow', async () => {
    await env.DB.prepare("INSERT INTO reports SELECT ?1, 1000, ?2, 'city', 'n42', '{}'")
      .bind(new Date().toISOString().slice(0, 10), idOf(1000))
      .run();

    const answer = await send(gem(1));

    expect(answer.status).toBe(503);
    await expect(answer.json()).resolves.toEqual({ error: 'full' });

    // One that is already there is still recognised: its phone stops sending it.
    const known = await send({ kind: 'city', id: idOf(1000), city: 'n42' });

    expect(known.status).toBe(200);
  });

  it('Given a database that does not answer, When a report arrives, Then the phone keeps it, and the log has no report', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await env.DB.exec('ALTER TABLE reports RENAME TO lost');

    const answer = await send(
      { kind: 'missing', id: idOf(1), city: 'sampletown', name: 'Bar Uno', street: 'Via Roma 1', purposes: ['bar'] },
      { address: '192.0.2.5' },
    );

    await env.DB.exec('ALTER TABLE lost RENAME TO reports');

    expect(answer.status).toBe(503);
    await expect(answer.json()).resolves.toEqual({ error: 'broken' });
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).toContain('no such table');
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/Bar Uno|Via Roma|192\.0\.2/);
  });
});

describe('the rest of the api', () => {
  it.each(['GET', 'PUT', 'DELETE', 'OPTIONS'])(
    'Given a report to send, When it is a %s, Then only a POST is right',
    async method => {
      const answer = await send(gem(), { method });

      expect(answer.status).toBe(405);
      expect(answer.headers.get('allow')).toBe('POST');
      await expect(answer.json()).resolves.toEqual({ error: 'method' });
      await expect(kept()).resolves.toEqual([]);
    },
  );

  it.each(['/api/', '/api/none', '/api/reports/', '/api/reports/1', '/api/Reports'])(
    'Given an address that does not exist (%s), When it is asked, Then the answer is not a page',
    async path => {
      const answer = await send(gem(), { path });

      expect(answer.status).toBe(404);
      await expect(answer.json()).resolves.toEqual({ error: 'unknown' });
    },
  );

  it('Given any answer, When it goes back, Then nobody keeps it for the next one', async () => {
    const answers = [await send(gem()), await send(gem(), { path: '/api/none' })];

    for (const { headers } of answers) {
      expect(headers.get('cache-control')).toBe('no-store');
      expect(headers.get('x-content-type-options')).toBe('nosniff');
      expect(headers.get('content-type')).toBe('application/json');
    }
  });

  it('Given an address that is not of the api, When it is asked, Then the site answers', async () => {
    const request = new Request<unknown, IncomingRequestCfProperties>(`${SITE}/a-page-that-is-not-there`);
    const site = vi.fn<Fetcher['fetch']>().mockResolvedValue(new Response('There is no such page.', { status: 404 }));
    const answer = await worker.fetch(request, { ...env, ASSETS: { ...env.ASSETS, fetch: site } });

    expect(answer.status).toBe(404);
    await expect(answer.text()).resolves.toBe('There is no such page.');
    expect(site).toHaveBeenCalledExactlyOnceWith(request);
  });
});

describe('every night', () => {
  /** A report of so many days ago. */
  async function arrived(kind: Report['kind'], days: number): Promise<void> {
    const day = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

    await env.DB.prepare("INSERT INTO reports VALUES (?1, ?2, ?3, ?4, 'sampletown', '{}')")
      .bind(day, days, crypto.randomUUID(), kind)
      .run();
  }

  it('Given reports of every age, When the night comes, Then the ones that are too old are deleted', async () => {
    const ages = { gem: [730, 731], missing: [90, 91], closure: [30, 31], city: [365, 366] } as const;

    for (const [kind, days] of Object.entries(ages)) {
      for (const age of days) {
        await arrived(kind as Report['kind'], age);
      }
    }

    await worker.scheduled(createScheduledController({ scheduledTime: new Date() }), env);

    const { results } = await env.DB.prepare('SELECT kind, n FROM reports ORDER BY n').run();

    expect(results).toEqual([
      { kind: 'closure', n: 30 },
      { kind: 'missing', n: 90 },
      { kind: 'city', n: 365 },
      { kind: 'gem', n: 730 },
    ]);
  });
});
