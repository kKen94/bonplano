import { readReport } from 'core';
import { MOST_BYTES, SECONDS_TO_WAIT } from '../constants.ts';
import { answer } from './answer.helper.ts';
import { keepReport } from './keep-report.helper.ts';
import { parseJson } from './parse-json.helper.ts';
import { readBody } from './read-body.helper.ts';
import { refuse } from './refuse.helper.ts';

/**
 * Receives what somebody reports (ADR 0020). When something is missing or makes no sense, the answer is one of the 400s:
 * sending it again is useless. When it is a 429 or one of the 500s, the phone keeps it and tries again later.
 */
export async function receiveReport(request: Request, { DB, LIMITER }: Env, today: string): Promise<Response> {
  const refusal = refuse(request);

  if (refusal !== null) {
    return refusal;
  }

  // The internet address is only counted: nothing writes it anywhere.
  const { success } = await LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? '' });

  if (!success) {
    return answer({ error: 'too-many' }, 429, { 'retry-after': SECONDS_TO_WAIT.toString() });
  }

  const body = await readBody(request, MOST_BYTES);

  if (body === null) {
    return answer({ error: 'too-long' }, 413);
  }

  const report = readReport(parseJson(body), today);

  if (report === null) {
    return answer({ error: 'invalid' }, 400);
  }

  return (await keepReport(DB, report, today)) ? answer({ received: true }) : answer({ error: 'full' }, 503);
}
