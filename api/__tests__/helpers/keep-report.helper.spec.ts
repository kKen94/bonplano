import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { KEEP_REPORT, MOST_IN_A_DAY } from '../../src/constants.ts';
import { keepReport } from '../../src/helpers/keep-report.helper.ts';
import { gem, idOf } from '../fixtures/request.fixture.ts';

describe('keepReport', () => {
  it('Given a full day, When the next one comes, Then it begins again from the first', async () => {
    await env.DB.prepare("INSERT INTO reports VALUES ('2026-12-28', 1000, ?1, 'city', 'n42', '{}')")
      .bind(idOf(1000))
      .run();

    await expect(keepReport(env.DB, gem(1), '2026-12-28')).resolves.toBe(false);
    await expect(keepReport(env.DB, gem(1), '2026-12-29')).resolves.toBe(true);
    await expect(env.DB.prepare('SELECT day, n FROM reports ORDER BY day').all()).resolves.toMatchObject({
      results: [
        { day: '2026-12-28', n: 1000 },
        { day: '2026-12-29', n: 1 },
      ],
    });
  });

  it('Given a day with many reports, When one more arrives, Then the database does not read them all', async () => {
    await env.DB.prepare(
      `WITH RECURSIVE count(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM count WHERE n < 999)
       INSERT INTO reports SELECT '2026-12-28', n, 'a report ' || n, 'city', 'n42', '{}' FROM count`,
    ).run();

    const { meta } = await env.DB.prepare(KEEP_REPORT)
      .bind('2026-12-28', idOf(1), 'city', 'n42', '{}', MOST_IN_A_DAY)
      .run();

    expect(meta).toMatchObject({ changes: 1 });
    expect(meta.rows_read).toBeLessThan(10);
  });
});
