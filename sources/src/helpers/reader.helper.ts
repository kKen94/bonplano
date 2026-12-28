import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { DAY_MILLISECONDS, POLITENESS, USER_AGENT } from '../constants.ts';
import type { Reader } from '../models/reader.model.ts';
import { mayOpen, readRobots } from './robots.helper.ts';

/**
 * Reads from the network without being a burden: one request at a time, a second apart, and nothing twice in a few days.
 *
 * @param folder where it keeps what it has read.
 */
export function createReader(folder: string): Reader {
  const robots = new Map<string, ReturnType<typeof readRobots>>();

  return { readData, readPage };

  /** Reads open data, which is published for programs. */
  async function readData(
    url: string,
    { days, isWhole = () => true, question = '' }: Parameters<Reader['readData']>[1],
  ): Promise<Buffer> {
    const answer = await readOnce(url, days, question, isWhole);

    if (answer === null) {
      throw new Error(`${url} is not there any more.`);
    }

    return answer;
  }

  /** Reads a page made for people, when its site lets programs in. Null when it may not, or when it is not there. */
  async function readPage(url: string, { days }: Parameters<Reader['readPage']>[1]): Promise<string | null> {
    const { origin } = new URL(url);
    const rules = robots.get(origin) ?? readRobots(String((await readOnce(`${origin}/robots.txt`, 1)) ?? ''));

    robots.set(origin, rules);

    return mayOpen(url, rules) ? ((await readOnce(url, days))?.toString('utf8') ?? null) : null;
  }

  async function readOnce(
    url: string,
    days: number,
    question = '',
    isWhole: (answer: Buffer) => boolean = () => true,
  ): Promise<Buffer | null> {
    const file = join(folder, createHash('sha256').update(`${url}\n${question}`).digest('hex'));
    const age = await stat(file).then(
      ({ mtimeMs }) => (Date.now() - mtimeMs) / DAY_MILLISECONDS,
      () => Infinity,
    );

    if (age <= days) {
      const kept = await readFile(file);

      return kept.length === 0 ? null : kept;
    }

    const answer = await ask(url, question, isWhole);

    await mkdir(folder, { recursive: true });
    // An empty file stands for a page that is not there: nobody has to be asked for it again tomorrow.
    await writeFile(file, answer ?? '');

    return answer;
  }
}

/** Asks until somebody answers, a few times, each after a longer wait. Null when there is nothing at that address. */
async function ask(url: string, question: string, isWhole: (answer: Buffer) => boolean): Promise<Buffer | null> {
  let problem = '';

  for (const seconds of POLITENESS.secondsBeforeEachTry) {
    await wait(seconds * 1000);

    const answer = await askOnce(url, question).catch((error: unknown) => String(error));

    if (typeof answer === 'string') {
      problem = answer;
    } else if (answer === null || isWhole(answer)) {
      return answer;
    } else {
      problem = 'its answer is not whole';
    }
  }

  throw new Error(`${url} cannot be read: ${problem}.`);
}

/** Null when there is nothing at that address, a text when the server has a problem. */
async function askOnce(url: string, question: string): Promise<Buffer | string | null> {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(POLITENESS.patienceSeconds * 1000),
    ...(question === '' ? {} : { method: 'POST', body: new URLSearchParams({ data: question }) }),
  });

  if (response.ok) {
    return Buffer.from(await response.arrayBuffer());
  }

  return response.status === 404 || response.status === 410 ? null : `it answers ${response.status}`;
}
