import { exports } from 'cloudflare:workers';
import type { Report } from 'core';

interface SendOptions {
  readonly address?: string | null;
  readonly headers?: Readonly<Record<string, string>>;
  readonly method?: string;
  readonly path?: string;
}

/** Where the site and the api are, in the tests. */
export const SITE = 'https://site.example';

/** So many reports, each with a number of its own. */
export function idOf(n: number): string {
  return `00000000-0000-4000-8000-${n.toString().padStart(12, '0')}`;
}

export function gem(n = 1, changes: Partial<Extract<Report, { kind: 'gem' }>> = {}): Report {
  return { kind: 'gem', id: idOf(n), city: 'sampletown', place: 'n7', purposes: ['restaurant'], ...changes };
}

/**
 * Sends something to the api, as the app does unless something else is said.
 *
 * @param address the internet address that it seems to come from: each time another one, because the api counts how many
 *   requests come from the same. Null when nobody says it, as on a machine where the api is tried.
 */
export function send(
  body: unknown,
  { address = crypto.randomUUID(), headers = {}, method = 'POST', path = '/api/reports' }: SendOptions = {},
): Promise<Response> {
  return exports.default.fetch(`${SITE}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(address === null ? {} : { 'cf-connecting-ip': address }),
      ...headers,
    },
    ...(method === 'GET' ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });
}
