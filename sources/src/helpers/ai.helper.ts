import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { AI_LIMITS, AI_MODELS, AI_SERVER, AI_SETTINGS, QUESTIONS } from '../constants/judging.ts';
import { POLITENESS, USER_AGENT } from '../constants/reading.ts';
import type { Ai, AiAccount, AiAnswers, AiQuestion, AiState, KeptAnswers } from '../models/ai.model.ts';
import type { Attempt } from '../models/attempt.model.ts';
import { askAgain, isWorthAgain } from './ask-again.helper.ts';
import { dayIn } from './date.helper.ts';

/**
 * Looks in the settings for who asks the AI.
 *
 * @throws when something is missing, saying what.
 */
export function findAiAccount(settings: Readonly<Record<string, string | undefined>>): AiAccount {
  const valueOf = (name: string): string => settings[name]?.trim() ?? '';
  const absent = Object.values(AI_SETTINGS).filter(name => valueOf(name) === '');

  if (absent.length > 0) {
    throw new Error(`The AI cannot be asked without ${absent.join(' and ')}.`);
  }

  return { account: valueOf(AI_SETTINGS.account), key: valueOf(AI_SETTINGS.key) };
}

/**
 * Asks the AI of Cloudflare, and never the same thing twice. It stops before what is free every day is over.
 *
 * @param folder where the answers are kept, with what each one cost.
 */
export async function createAi(folder: string, { account, key }: AiAccount): Promise<Ai> {
  await mkdir(folder, { recursive: true });

  // The free neurons start again at midnight in Greenwich.
  const today = dayIn('UTC', new Date());
  let spent = await spentOn(today, folder);

  const ask = async <Name extends string>(
    size: keyof typeof AI_MODELS,
    state: AiState,
    questions: Readonly<Record<Name, AiQuestion & { readonly type: 'choice' }>>,
  ): Promise<Readonly<Record<Name, AiAnswers[string]>> | null> => {
    const { name, neurons } = AI_MODELS[size];
    const question = JSON.stringify({ model: name, state, questions }, wellFormed);
    const file = join(folder, createHash('sha256').update(question).digest('hex'));
    const kept = await readKept(file);

    if (kept !== null) {
      return kept.answers;
    }

    if (spent >= AI_LIMITS.neuronsPerDay) {
      return null;
    }

    const answer = await askAgain('The AI', () =>
      askOnce(`${AI_SERVER}/${account}/ai/run/@cf/cloudflare/${name}`, key, question, Object.keys(questions)),
    );

    if (answer === null) {
      spent = Infinity;

      return null;
    }

    const cost = (answer.tokens * neurons) / 1_000_000;

    spent += cost;
    await writeFile(file, JSON.stringify({ day: today, neurons: cost, answers: answer.answers } satisfies KeptAnswers));

    return answer.answers;
  };

  return {
    judge: (size, state) => ask(size, state, QUESTIONS),
    choose: async (state, question) => {
      return (await ask('small', state, { choice: { type: 'choice', ...question } }))?.choice ?? null;
    },
  };
}

/** Words that were cut in the middle of an emoji end with half of it: the AI refuses the whole question for that. */
function wellFormed(_: string, value: unknown): unknown {
  return typeof value === 'string' ? value.toWellFormed() : value;
}

async function spentOn(day: string, folder: string): Promise<number> {
  const kept = await Promise.all((await readdir(folder)).map(name => readKept(join(folder, name))));

  return kept.reduce((sum, answer) => sum + (answer?.day === day ? answer.neurons : 0), 0);
}

/** Null when nobody has asked yet, or when the program was stopped while it was writing the answer. */
async function readKept(file: string): Promise<KeptAnswers | null> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as KeptAnswers;
  } catch {
    return null;
  }
}

/** The answer is null when what is free is over. */
async function askOnce(
  url: string,
  key: string,
  question: string,
  names: readonly string[],
): Promise<Attempt<{ readonly answers: AiAnswers; readonly tokens: number } | null>> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
    body: question,
    signal: AbortSignal.timeout(POLITENESS.patienceInSeconds * 1000),
  });

  if (!response.ok) {
    return AI_LIMITS.isOver.test(await response.text())
      ? { answer: null }
      : { problem: `it answers ${response.status}`, isWorthAgain: isWorthAgain(response.status) };
  }

  const { result } = (await response.json()) as {
    readonly result?: {
      readonly answers?: Readonly<Record<string, { readonly probabilities: AiAnswers[string] }>>;
      readonly usage?: { readonly input_tokens: number };
    };
  };
  const answers = names.flatMap(name => {
    const answer = result?.answers?.[name];

    return answer === undefined ? [] : [[name, answer.probabilities] as const];
  });

  if (answers.length < names.length || result?.usage === undefined) {
    return { problem: 'its answer is not whole', isWorthAgain: true };
  }

  return { answer: { answers: Object.fromEntries(answers), tokens: result.usage.input_tokens } };
}
