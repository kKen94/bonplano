import { REPORTS_PATH, type Report } from 'core';
import { REFUSALS } from '@/constants/reports';
import { withPatience } from '@/helpers/patience.helper';

/**
 * Sends a report to the api (ADR 0020).
 *
 * @returns "received" or "refused" only when it is the api that says so. Anything else is "later": there is no
 *   connection, the api has no more room for today, or the answer is of somebody in between, as the page where a hotel
 *   asks who you are before it lets you on the network.
 */
export async function sendReport(report: Report): Promise<'received' | 'refused' | 'later'> {
  try {
    return await withPatience(async signal => {
      const answer = await fetch(REPORTS_PATH, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(report),
        // It gets there even if the page is closed in the meantime.
        keepalive: true,
        signal,
      });
      const said = (await answer.json()) as Readonly<Record<string, unknown>> | null;

      if (answer.ok && said?.['received'] === true) {
        return 'received';
      }

      return REFUSALS.includes(answer.status) && typeof said?.['error'] === 'string' ? 'refused' : 'later';
    });
  } catch {
    // Nobody answered, or not in the way of the api.
    return 'later';
  }
}
