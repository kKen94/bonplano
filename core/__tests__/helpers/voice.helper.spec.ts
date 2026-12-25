import { describe, expect, it } from 'vitest';
import { independentVoices, voiceWeight } from '../../src/helpers/voice.helper.ts';
import { HALF_LIFE_AGO, TODAY, voice } from '../fixtures/evidence.fixture.ts';

describe('voiceWeight', () => {
  it.each([
    ['precise praise of today', voice('a'), 1],
    ['praise that does not say what is good', voice('a', { praises: [] }), 0.5],
    ['criticism, which has nothing to praise', voice('a', { opinion: 'against', praises: [] }), 1],
    ['precise praise of four years and a half ago', voice('a', { date: HALF_LIFE_AGO }), 0.5],
    ['generic praise of four years and a half ago', voice('a', { date: HALF_LIFE_AGO, praises: [] }), 0.25],
  ])('Given %s, When it is weighed, Then it counts as much as expected', (_, given, expected) => {
    expect(voiceWeight(given, TODAY)).toBeCloseTo(expected, 3);
  });
});

describe('independentVoices', () => {
  it('Given two pages of the same site, When the voices are kept, Then only the one that counts most is heard', () => {
    const generic = voice('a', { url: 'https://a.example/new', praises: [] });
    const precise = voice('a', { url: 'https://a.example/old', date: '2025-12-25' });

    expect(independentVoices([generic, precise], TODAY)).toEqual([precise]);
  });

  it('Given one person who writes on two sites, When the voices are kept, Then that person is heard once', () => {
    const first = voice('a', { author: 'jane roe' });
    const second = voice('b', { author: 'jane roe', date: HALF_LIFE_AGO });

    expect(independentVoices([second, first], TODAY)).toEqual([first]);
  });

  it('Given two sites that do not say who writes, When the voices are kept, Then both are heard', () => {
    const voices = [voice('a'), voice('b')];

    expect(independentVoices(voices, TODAY)).toEqual(voices);
  });

  it('Given a site whose first voice was already heard elsewhere, When another person writes there, Then it is heard', () => {
    const heard = voice('a', { author: 'jane roe' });
    const repeated = voice('b', { author: 'jane roe', url: 'https://b.example/1', date: '2026-12-01' });
    const other = voice('b', { author: 'john doe', url: 'https://b.example/2', date: '2026-11-01' });

    expect(independentVoices([heard, repeated, other], TODAY)).toEqual([heard, other]);
  });

  it('Given a recent page that only names the place, When the voices are kept, Then the old praise of that site stays', () => {
    const news = voice('a', { url: 'https://a.example/news', opinion: 'neutral' });
    const review = voice('a', { url: 'https://a.example/review', date: HALF_LIFE_AGO });

    expect(independentVoices([news, review], TODAY)).toEqual([review]);
  });

  it('Given a site that changed its mind, When the voices are kept, Then the new criticism takes the place of the praise', () => {
    const praise = voice('a', { url: 'https://a.example/1', date: '2025-12-25' });
    const criticism = voice('a', { url: 'https://a.example/2', opinion: 'against', praises: [] });

    expect(independentVoices([praise, criticism], TODAY)).toEqual([criticism]);
  });

  it('Given voices in any order, When they are kept, Then the strongest comes first, and equal ones go by address', () => {
    const [strongest, equal, weakest] = [voice('a'), voice('b'), voice('c', { praises: [] })];

    expect(independentVoices([weakest, equal, strongest], TODAY)).toEqual([strongest, equal, weakest]);
    expect(independentVoices([strongest, weakest, equal], TODAY)).toEqual([strongest, equal, weakest]);
  });
});
