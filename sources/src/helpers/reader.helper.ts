import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MAP_SERVER } from '../constants/map.ts';
import { DAY_MILLISECONDS, MAP_USER_AGENT, POLITENESS, USER_AGENT } from '../constants/reading.ts';
import type { Attempt } from '../models/attempt.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { askAgain, isWorthAgain } from './ask-again.helper.ts';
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
    { days, daysWhenBusy = 0, isWhole = () => true, question = '' }: Parameters<Reader['readData']>[1],
  ): Promise<Buffer> {
    const answer = await readOnce(url, { days, daysWhenBusy }, question, isWhole);

    if (answer === null) {
      throw new Error(`${url} is not there any more.`);
    }

    return answer;
  }

  /** Reads a page made for people, when its site lets programs in. Null when it may not, or when it is not there. */
  async function readPage(url: string, { days }: Parameters<Reader['readPage']>[1]): Promise<string | null> {
    const { origin } = new URL(url);
    const rules = robots.get(origin) ?? readRobots(String((await readOnce(`${origin}/robots.txt`, { days: 1 })) ?? ''));

    robots.set(origin, rules);

    return mayOpen(url, rules) ? ((await readOnce(url, { days }))?.toString('utf8') ?? null) : null;
  }

  async function readOnce(
    url: string,
    { days, daysWhenBusy = 0 }: { readonly days: number; readonly daysWhenBusy?: number },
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

    let answer: Buffer | null;

    try {
      answer = await askAgain(url, () => askOnce(url, question, isWhole));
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

/** The answer is null when there is nothing at that address. */
async function askOnce(
  url: string,
  question: string,
  isWhole: (answer: Buffer) => boolean,
): Promise<Attempt<Buffer | null>> {
  const response = await fetch(url, {
    headers: { 'User-Agent': url === MAP_SERVER ? MAP_USER_AGENT : USER_AGENT },
    signal: AbortSignal.timeout(POLITENESS.patienceInSeconds * 1000),
    ...(question === '' ? {} : { method: 'POST', body: new URLSearchParams({ data: question }) }),
  });

  if (response.ok) {
    const answer = Buffer.from(await response.arrayBuffer());

    return isWhole(answer) ? { answer } : { problem: 'its answer is not whole', isWorthAgain: true };
  }

  return response.status === 404 || response.status === 410
    ? { answer: null }
    : { problem: `it answers ${response.status}`, isWorthAgain: isWorthAgain(response.status) };
}
