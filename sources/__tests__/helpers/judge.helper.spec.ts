import { describe, expect, it, vi } from 'vitest';
import { judgeMentions } from '../../src/helpers/judge.helper.ts';
import type { Ai, Judgement } from '../../src/models/ai.model.ts';
import type { Mention } from '../../src/models/mention.model.ts';
import { pageOf } from '../fixtures/city.fixture.ts';
import { aiWith, judgement, mention } from '../fixtures/judgement.fixture.ts';

const NEUTRAL = judgement({ stance: { recommends: 0.1, in_passing: 0.9 } });
const AGAINST = judgement({ stance: { recommends: 0.05, advises_against: 0.9 } });

describe('judgeMentions', () => {
  /** An AI that answers something about each page, by its title. What it does not know is for tomorrow. */
  function aiThat(
    small: Readonly<Record<string, Judgement>>,
    large = small,
  ): Ai & { judge: ReturnType<typeof vi.fn<Ai['judge']>> } {
    return {
      ...aiWith(),
      judge: vi.fn<Ai['judge']>((size, { title }) => {
        return Promise.resolve((size === 'small' ? small : large)[title ?? ''] ?? null);
      }),
    };
  }

  it('Given a page that recommends a place, When it is judged, Then both models are asked, and it is for it', async () => {
    const ai = aiThat({ 'Where to eat': judgement() });
    const one = mention({ author: 'Anna Rossi' });

    await expect(judgeMentions(ai, [one], 'A city')).resolves.toEqual({
      mentions: [{ mention: one, opinion: 'for', use: 'meal' }],
      left: 0,
    });

    const state = {
      place: 'Da Vito',
      city: 'A city',
      site: 'a-guide.example',
      title: 'Where to eat',
      published: '2026-12-27',
      writer: 'Anna Rossi',
      text: 'At Da Vito the tagliatelle are good.',
    };

    expect(ai.judge.mock.calls).toEqual([
      ['small', state],
      ['large', state],
    ]);
  });

  it('Given a page that only names a place, When the small one is sure of it, Then the large one is not asked', async () => {
    const ai = aiThat({ 'Where to eat': NEUTRAL });

    await expect(judgeMentions(ai, [mention()], 'A city')).resolves.toEqual({ mentions: [], left: 0 });
    expect(ai.judge).toHaveBeenCalledTimes(1);
  });

  it('Given a page that advises against a place, When it is judged, Then it is against it', async () => {
    const { mentions } = await judgeMentions(aiThat({ 'Where to eat': AGAINST }), [mention()], 'A city');

    expect(mentions.map(({ opinion }) => opinion)).toEqual(['against']);
  });

  it.each([
    ['the large one is less sure', judgement({ stance: { recommends: 0.6 } })],
    ['the customers say it', judgement({ whose: { customers: 0.5 } })],
    ['the place itself says it', judgement({ whose: { place_itself: 0.5 } })],
    ['nobody says anything', { stance: {}, whose: {}, use: {} }],
  ])('Given a page that seems to recommend a place, When %s, Then it does not count', async (_, large) => {
    const ai = aiThat({ 'Where to eat': judgement() }, { 'Where to eat': large });

    await expect(judgeMentions(ai, [mention()], 'A city')).resolves.toEqual({ mentions: [], left: 0 });
  });

  it('Given several pages of a guide on a place, When they are judged, Then the newest that tells is enough', async () => {
    const page = (title: string, date: string | null): Mention =>
      mention({ title, date, url: `${pageOf('a-guide')}/${title}` });
    const pages = [
      page('undated', null),
      page('old', '2020-01-01'),
      page('new', '2026-01-01'),
      page('middle', '2023-01-01'),
    ];
    const ai = aiThat({ new: NEUTRAL, middle: judgement(), old: AGAINST, undated: AGAINST });

    const { mentions } = await judgeMentions(ai, pages, 'A city');

    expect(mentions.map(({ mention: { article } }) => article.title)).toEqual(['middle']);
    expect(ai.judge.mock.calls.map(([size, { title }]) => `${size} ${title ?? ''}`)).toEqual([
      'small new',
      'small middle',
      'large middle',
    ]);
  });

  it('Given pages that only name a place, When they are judged, Then they come after the ones about it, and three are enough', async () => {
    const page = (title: string, date: string, isAbout: boolean): Mention =>
      mention({ title, date, url: `${pageOf('a-guide')}/${title}` }, { isAbout });
    const pages = [
      page('named', '2026-04-01', false),
      page('named before', '2026-03-01', false),
      page('new', '2026-02-01', true),
      page('old', '2020-01-01', true),
    ];
    const ai = aiThat({ named: NEUTRAL, 'named before': NEUTRAL, new: NEUTRAL, old: NEUTRAL });

    await judgeMentions(ai, pages, 'A city');

    expect(ai.judge.mock.calls.map(([, { title }]) => title)).toEqual(['new', 'old', 'named']);
  });

  it('Given a guide that never speaks of a place, When it is judged, Then nobody is asked', async () => {
    const ai = aiThat({ 'Where to eat': judgement() });

    await expect(judgeMentions(ai, [mention({}, { isAbout: false })], 'A city')).resolves.toEqual({
      mentions: [],
      left: 0,
    });
    expect(ai.judge).not.toHaveBeenCalled();
  });

  it('Given two guides and two places, When they are judged, Then each guide has its say on each place', async () => {
    const other = { url: pageOf('another-guide') };
    const all = [mention(), mention(other), mention({}, { place: 'n2' }), mention(other, { place: 'n2' })];

    const { mentions } = await judgeMentions(aiThat({ 'Where to eat': judgement() }), all, 'A city');

    expect(mentions.map(one => one.mention)).toEqual(all);
  });

  it('Given an AI that has answered enough for today, When it is asked, Then it says how much is left', async () => {
    const ai = aiThat({ 'Where to eat': judgement(), half: judgement() }, { 'Where to eat': judgement() });
    const all = [mention(), mention({ title: 'half', url: pageOf('b') }), mention({ title: 'none', url: pageOf('c') })];

    const { left, mentions } = await judgeMentions(ai, all, 'A city');

    expect(left).toBe(2);
    expect(mentions).toHaveLength(1);
  });

  it('Given a use that nobody tells, When it is judged, Then it is unknown', async () => {
    const { mentions } = await judgeMentions(aiThat({ 'Where to eat': judgement({ use: {} }) }), [mention()], 'A city');

    expect(mentions[0]?.use).toBe('unknown');
  });
});
