import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAi, findAiAccount } from '../../src/helpers/ai.helper.ts';
import { judgement } from '../fixtures/judgement.fixture.ts';

vi.mock('node:timers/promises', async () => {
  const { waitNoTime } = await import('../fixtures/waits.fixture.ts');

  return { setTimeout: waitNoTime };
});

const ACCOUNT = { account: 'an-account', key: 'a-key' };
const STATE = { place: 'Da Vito', text: 'It is good.', writer: null };

describe('findAiAccount', () => {
  it('Given the settings, When they are read, Then there is who asks', () => {
    expect(findAiAccount({ AI_ACCOUNT: ' an-account\n', AI_KEY: 'a-key' })).toEqual(ACCOUNT);
  });

  it.each([
    [{}, 'AI_ACCOUNT and AI_KEY'],
    [{ AI_ACCOUNT: 'an-account', AI_KEY: ' ' }, 'AI_KEY'],
  ])('Given %o, When they are read, Then it says what is missing', (settings, missing) => {
    expect(() => findAiAccount(settings)).toThrow(`The AI cannot be asked without ${missing}.`);
  });
});

describe('createAi', () => {
  let folder = '';
  const ask = vi.fn<typeof fetch>();

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'ai-'));
    vi.useFakeTimers({ now: new Date('2026-12-28T23:30:00Z'), toFake: ['Date'] });
    vi.stubGlobal('fetch', ask);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await rm(folder, { recursive: true });
  });

  /** An answer about a question that is so many tokens long. */
  function answered(tokens = 1000): Response {
    const { stance, use, whose } = judgement();
    const answers = { stance: { probabilities: stance }, use: { probabilities: use }, whose: { probabilities: whose } };

    return Response.json({ success: true, result: { answers, usage: { input_tokens: tokens } } });
  }

  it('Given a question, When it is asked twice, Then the AI answers once, whoever asks', async () => {
    ask.mockResolvedValueOnce(answered());

    const ai = await createAi(join(folder, 'answers'), ACCOUNT);

    await expect(ai.judge('small', STATE)).resolves.toEqual(judgement());
    await expect(ai.judge('small', STATE)).resolves.toEqual(judgement());
    await expect((await createAi(join(folder, 'answers'), ACCOUNT)).judge('small', STATE)).resolves.toEqual(
      judgement(),
    );
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('Given words that were cut in the middle of an emoji, When the AI is asked, Then it gets a text that it can read', async () => {
    ask.mockResolvedValueOnce(answered());

    const ai = await createAi(folder, ACCOUNT);

    await ai.judge('small', { ...STATE, text: 'Good 😀. My story 😀'.slice(0, -1) });

    expect(ask.mock.calls[0]?.[1]?.body).toContain('"text":"Good 😀. My story \uFFFD"');
  });

  it('Given some answers to choose from, When the small one is asked, Then there is how likely each is', async () => {
    const probabilities = { amount_25: 0.9, single_things: 0.1 };

    ask.mockResolvedValueOnce(
      Response.json({ result: { answers: { choice: { probabilities } }, usage: { input_tokens: 800 } } }),
    );

    const ai = await createAi(folder, ACCOUNT);
    const question = { instructions: 'How much?', criteria: { amount_25: '25 euros', single_things: 'None' } };

    await expect(ai.choose(STATE, question)).resolves.toEqual(probabilities);
    expect(ask.mock.calls[0]?.[0]).toMatch(/clef-flash$/);
    expect(ask.mock.calls[0]?.[1]?.body).toContain(
      '"questions":{"choice":{"type":"choice","instructions":"How much?","criteria":{"amount_25":"25 euros"',
    );
  });

  it('Given an AI that has answered enough, When it has to choose, Then it does not', async () => {
    ask.mockResolvedValueOnce(new Response('4006: daily neurons are over', { status: 429 }));

    const ai = await createAi(folder, ACCOUNT);

    await expect(ai.choose(STATE, { instructions: 'How much?', criteria: {} })).resolves.toBeNull();
  });

  it('Given a program that was stopped while it was writing, When it starts again, Then the AI is asked again', async () => {
    ask.mockImplementation(() => Promise.resolve(answered()));
    await (await createAi(folder, ACCOUNT)).judge('small', STATE);

    const [name = ''] = await readdir(folder);

    await writeFile(join(folder, name), '{"day":"2026-12-28","neur');

    await expect((await createAi(folder, ACCOUNT)).judge('small', STATE)).resolves.toEqual(judgement());
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('Given the two models, When they are asked, Then each has the question, the key and an address of its own', async () => {
    ask.mockImplementation(() => Promise.resolve(answered()));

    const ai = await createAi(folder, ACCOUNT);

    await ai.judge('small', STATE);
    await ai.judge('large', STATE);

    expect(ask.mock.calls.map(([url]) => url)).toEqual([
      'https://api.cloudflare.com/client/v4/accounts/an-account/ai/run/@cf/cloudflare/clef-flash',
      'https://api.cloudflare.com/client/v4/accounts/an-account/ai/run/@cf/cloudflare/clef-2',
    ]);
    expect(ask.mock.calls[0]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer a-key' });
    expect(ask.mock.calls[1]?.[1]?.body).toContain('{"model":"clef-2","state":{"place":"Da Vito"');
  });

  it('Given what is free in a day, When it is over, Then nobody asks until the day after, and the answers are still there', async () => {
    // The large one takes 21,818 neurons for a million tokens: these are 8,727 and then 9,818.
    ask.mockResolvedValueOnce(answered(400_000)).mockResolvedValueOnce(answered(50_000));

    const ai = await createAi(folder, ACCOUNT);

    await ai.judge('large', STATE);
    await ai.judge('large', { ...STATE, place: 'Another' });
    await expect(ai.judge('large', { ...STATE, place: 'A third' })).resolves.toBeNull();
    await expect(ai.judge('large', STATE)).resolves.toEqual(judgement());
    // Another run of the same day knows it too.
    await expect((await createAi(folder, ACCOUNT)).judge('small', { place: 'A third' })).resolves.toBeNull();
    expect(ask).toHaveBeenCalledTimes(2);

    // Midnight in Greenwich.
    vi.setSystemTime(new Date('2026-12-29T00:00:00Z'));
    ask.mockResolvedValueOnce(answered());
    await expect((await createAi(folder, ACCOUNT)).judge('small', { place: 'A third' })).resolves.toEqual(judgement());
  });

  it('Given a server that says that the day is over, When it is asked, Then nobody asks again', async () => {
    const over = { errors: [{ message: 'you have used up your daily free allocation of 10,000 neurons' }] };

    ask.mockResolvedValueOnce(Response.json(over, { status: 429 }));

    const ai = await createAi(folder, ACCOUNT);

    await expect(ai.judge('small', STATE)).resolves.toBeNull();
    await expect(ai.judge('small', { place: 'Another' })).resolves.toBeNull();
    expect(ask).toHaveBeenCalledTimes(1);
    await expect(readdir(folder)).resolves.toEqual([]);
  });

  it('Given a server that is busy or answers halfway, When it is asked, Then it is asked again', async () => {
    ask
      .mockResolvedValueOnce(new Response('busy', { status: 429 }))
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ result: { answers: {} } }))
      .mockResolvedValueOnce(answered());

    await expect((await createAi(folder, ACCOUNT)).judge('small', STATE)).resolves.toEqual(judgement());
  });

  it('Given a key that is not good, When it is used, Then the program stops and does not say it', async () => {
    ask.mockResolvedValueOnce(new Response('Authentication error', { status: 401 }));

    const problem = await (await createAi(folder, ACCOUNT)).judge('small', STATE).catch(String);

    expect(problem).toBe('Error: The AI cannot be read: it answers 401.');
  });
});
