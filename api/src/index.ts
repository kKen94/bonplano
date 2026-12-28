import { REPORTS_PATH } from 'core';
import { answer } from './helpers/answer.helper.ts';
import { forgetReports } from './helpers/forget-reports.helper.ts';
import { receiveReport } from './helpers/receive-report.helper.ts';

/** The site and the api, at one address: the files are served as they are, and this runs only for `/api/` (ADR 0022). */
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    // What is not a file and not of the api is a page that does not exist.
    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (pathname !== REPORTS_PATH) {
      return answer({ error: 'unknown' }, 404);
    }

    try {
      return await receiveReport(request, env, new Date().toISOString().slice(0, 10));
    } catch (error) {
      // Only what went wrong: a report never gets into the log.
      console.error(String(error));

      return answer({ error: 'broken' }, 503);
    }
  },

  async scheduled({ scheduledTime }, env) {
    await forgetReports(env.DB, new Date(scheduledTime).toISOString().slice(0, 10));
  },
} satisfies ExportedHandler<Env>;
