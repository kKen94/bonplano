import { answer } from './answer.helper.ts';

/**
 * Looks at a request before reading what it brings.
 *
 * @returns why it cannot be a report from the app, or null when it can.
 */
export function refuse(request: Request): Response | null {
  const { headers, method, url } = request;
  const origin = headers.get('origin');

  if (method !== 'POST') {
    return answer({ error: 'method' }, 405, { allow: 'POST' });
  }

  // A browser says which site a page is of. The app on a phone is not a page, and says nothing.
  if (origin !== null && origin !== new URL(url).origin) {
    return answer({ error: 'another-site' }, 403);
  }

  // The page of another site can send a form without asking anybody, and never this.
  if (headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json') {
    return answer({ error: 'not-json' }, 415);
  }

  return null;
}
