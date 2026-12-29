import { setTimeout as wait } from 'node:timers/promises';
import { NOT_NOW, POLITENESS } from '../constants/reading.ts';
import type { Attempt } from '../models/attempt.model.ts';

/** How long to wait before asking, in milliseconds, after some failures in a row. */
function pauseAfter(failures: number): number {
  // Each pause is longer than the one before: it is the longest of as many as the failures.
  return Math.max(...POLITENESS.pausesInSeconds.slice(0, failures + 1)) * 1000;
}

/**
 * Asks until somebody answers, or until it is clear that nobody will.
 *
 * @param what what is being asked for, to say it when nobody answers.
 * @param askOnce asks. What it throws is a problem like the others, such as a connection that breaks.
 * @param minutes for how long.
 */
export async function askAgain<T>(
  what: string,
  askOnce: () => Promise<Attempt<T>>,
  minutes: number = POLITENESS.minutesInAll,
): Promise<T> {
  const end = Date.now() + minutes * 60_000;
  let problem = '';

  for (let failures = 0; Date.now() < end; failures += 1) {
    await wait(pauseAfter(failures));

    const attempt = await askOnce().catch((error: unknown) => ({ problem: String(error), isWorthAgain: true }));

    if ('answer' in attempt) {
      return attempt.answer;
    }

    problem = attempt.problem;

    if (!attempt.isWorthAgain) {
      break;
    }
  }

  throw new Error(`${what} cannot be read: ${problem}.`);
}

/** Tells whether whoever answers this way may do better later: it broke, or it is busy. */
export function isWorthAgain(status: number): boolean {
  return status >= 500 || NOT_NOW.includes(status);
}
