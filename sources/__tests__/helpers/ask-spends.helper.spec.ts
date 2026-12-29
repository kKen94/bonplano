import { describe, expect, it, vi } from 'vitest';
import { askSpends } from '../../src/helpers/ask-spends.helper.ts';
import type { Ai } from '../../src/models/ai.model.ts';
import type { JudgedMention } from '../../src/models/judged.model.ts';
import { TODAY, facts, pageOf } from '../fixtures/city.fixture.ts';
import { aiWith, judged, mention } from '../fixtures/judgement.fixture.ts';

describe('askSpends', () => {
  function page(text: string, date: string | null = '2026-03-01'): JudgedMention {
    return judged({ mention: mention({ date }, { text }) });
  }

  function aiThatChooses(answers: Awaited<ReturnType<Ai['choose']>>): Ai & {
    choose: ReturnType<typeof vi.fn<Ai['choose']>>;
  } {
    return { ...aiWith(), choose: vi.fn<Ai['choose']>(() => Promise.resolve(answers)) };
  }

  it('Given a page with some amounts, When the AI is asked, Then it chooses among them', async () => {
    const ai = aiThatChooses({ amount_30: 0.8, single_things: 0.2 });
    const one = page('Da Vito: antipasti a 7,50 euro, menù a 30 euro.');

    await expect(askSpends(ai, [one], facts(), TODAY)).resolves.toEqual({
      mentions: [{ ...one, spend: { amount: 30, url: pageOf('a-guide'), date: '2026-03-01' } }],
      left: 0,
    });

    const [state, question] = ai.choose.mock.calls[0] ?? [];

    expect(state).toMatchObject({ place: 'Da Vito', city: 'A city', site: 'a-guide.example' });
    expect(question?.criteria).toEqual({
      amount_7_5: '7.5 euros',
      amount_30: '30 euros',
      single_things: expect.stringContaining('single dishes') as string,
      something_else: expect.stringContaining('another place') as string,
    });
  });

  it('Given a page that says from how much to how much, When the AI chooses, Then it is what is in the middle', async () => {
    const { mentions } = await askSpends(aiThatChooses({ amount_25: 0.9 }), [page('25-30 €')], facts(), TODAY);

    expect(mentions[0]?.spend).toMatchObject({ amount: 27.5, of: 'from 25 to 30' });
  });

  it('Given a page with no date, When it says what one spends, Then the price is of the day it was read', async () => {
    const { mentions } = await askSpends(aiThatChooses({ amount_25: 0.9 }), [page('25 €', null)], facts(), TODAY);

    expect(mentions[0]?.spend?.date).toBe(TODAY);
  });

  it.each([
    ['it is not sure', { amount_25: 0.4, single_things: 0.3 }],
    ['they are single things', { amount_25: 0.2, single_things: 0.8 }],
  ])('Given a page with some amounts, When the AI says that %s, Then there is no price', async (_, answers) => {
    const one = page('25 €');

    await expect(askSpends(aiThatChooses(answers), [one], facts(), TODAY)).resolves.toEqual({
      mentions: [one],
      left: 0,
    });
  });

  it('Given pages without amounts, or about something to see, When they are read, Then the AI is not asked', async () => {
    const ai = aiThatChooses({ amount_25: 0.9 });
    const all = [page('Si mangia bene.'), { ...page('Ingresso 25 €'), use: 'seeing' as const }];

    await expect(askSpends(ai, all, facts(), TODAY)).resolves.toEqual({ mentions: all, left: 0 });
    expect(ai.choose).not.toHaveBeenCalled();
  });

  it('Given an AI that has answered enough, When it is asked, Then it says how much is left', async () => {
    const plain = page('Si mangia bene.');

    await expect(askSpends(aiThatChooses(null), [page('25 €'), plain], facts(), TODAY)).resolves.toEqual({
      mentions: [plain],
      left: 1,
    });
  });
});
