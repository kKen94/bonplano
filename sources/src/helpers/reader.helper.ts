import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { MAP_SERVER } from '../constants/map.ts';
import { ANY_ROBOT, DAY_MILLISECONDS, MAP_USER_AGENT, POLITENESS, RESERVED, USER_AGENT } from '../constants/reading.ts';
import type { Attempt } from '../models/attempt.model.ts';
import type { ReadOptions, Reader } from '../models/reader.model.ts';
import type { RobotRules } from '../models/robot-rule.model.ts';
import { askAgain, isWorthAgain } from './ask-again.helper.ts';
import { publisherOf } from './publisher.helper.ts';
import { mayOpen, readRobots } from './robots.helper.ts';

/**
 * Reads from the network without being a burden: one request at a time, a second apart, and nothing twice in a few days.
 *
 * @param folder where it keeps what it has read.
 * @param names the names it answers to, for the sites that let in some programs and not others.
 * @param minutes for how long it asks again whoever does not answer.
 */
export function createReader(
  folder: string,
  names: readonly string[] = [ANY_ROBOT],
  minutes: number = POLITENESS.minutesInAll,
): Reader {
  const robots = new Map<string, RobotRules>();

  return { readData, readPage };

  /** Reads open data, which is published for programs. */
  async function readData(url: string, options: Parameters<Reader['readData']>[1]): Promise<Buffer> {
    const answer = await readOnce(url, options);

    if (answer === null) {
      throw new Error(`${url} is not there any more.`);
    }

    return answer;
  }

  /** Reads a page made for people, when its site lets programs in. Null when it may not, or when it is not there. */
  async function readPage(url: string, { days, publisher }: Parameters<Reader['readPage']>[1]): Promise<string | null> {
    if (!(await isOpen(url))) {
      return null;
    }

    const { delay } = await rulesOf(url);
    const page = await readOnce(url, {
      days,
      delay,
      mayMoveTo: async moved => (publisher === undefined || publisherOf(moved) === publisher) && (await isOpen(moved)),
    });

    return page?.toString('utf8') ?? null;
  }

  async function isOpen(url: string): Promise<boolean> {
    const rules = await rulesOf(url);

    return rules.delay <= POLITENESS.longestDelay && mayOpen(url, rules);
  }

  /** What the site of a page lets this program do. */
  async function rulesOf(url: string): Promise<RobotRules> {
    const { origin } = new URL(url);
    const rules =
      robots.get(origin) ?? readRobots(String((await readOnce(`${origin}/robots.txt`, { days: 1 })) ?? ''), names);

    robots.set(origin, rules);

    return rules;
  }

  async function readOnce(url: string, options: ReadOptions): Promise<Buffer | null> {
    const { days, daysWhenBusy = 0, delay = 0, question = '' } = options;
    const file = join(folder, createHash('sha256').update(`${url}\n${question}`).digest('hex'));
    const age = await ageOf(file);

    if (age <= days) {
      const kept = await readFile(file);

      return kept.length === 0 ? null : kept;
    }

    let answer: Buffer | null;

    // A second goes by before every request anyway.
    if (delay > 1) {
      await wait((delay - 1) * 1000);
    }

    try {
      answer = await askAgain(url, () => askOnce(url, options), minutes);
    } catch (error) {
      if (age <= daysWhenBusy) {
        // It stays as old as it is: tomorrow it is asked again.
        return readFile(file);
      }

      throw error;
    }

    await mkdir(folder, { recursive: true });
    // An empty file stands for a page that is not there: nobody has to be asked for it again tomorrow.
    await writeFile(file, answer ?? '');

    return answer;
  }
}

/** How many days ago something was kept. */
function ageOf(file: string): Promise<number> {
  return stat(file).then(
    ({ mtimeMs }) => (Date.now() - mtimeMs) / DAY_MILLISECONDS,
    () => Infinity,
  );
}

/** The answer is null when there is nothing at that address, or nothing for a program. */
async function askOnce(
  url: string,
  { isWhole = () => true, mayMoveTo, question = '' }: ReadOptions,
): Promise<Attempt<Buffer | null>> {
  const response = await fetch(url, {
    headers: { 'User-Agent': url === MAP_SERVER ? MAP_USER_AGENT : USER_AGENT },
    signal: AbortSignal.timeout(POLITENESS.patienceInSeconds * 1000),
    ...(question === '' ? {} : { method: 'POST', body: new URLSearchParams({ data: question }) }),
  });

  if (response.headers.get(RESERVED.header) === '1') {
    return { answer: null };
  }

  // What has moved is under the rules of the site where it is now.
  if (response.redirected && (await mayMoveTo?.(response.url)) === false) {
    return { answer: null };
  }

  if (response.ok) {
    const answer = Buffer.from(await response.arrayBuffer());

    return isWhole(answer) ? { answer } : { problem: 'its answer is not whole', isWorthAgain: true };
  }

  return response.status === 404 || response.status === 410
    ? { answer: null }
    : { problem: `it answers ${response.status}`, isWorthAgain: isWorthAgain(response.status) };
}
