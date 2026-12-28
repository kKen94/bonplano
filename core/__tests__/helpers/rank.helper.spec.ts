import { describe, expect, it } from 'vitest';
import { rankPlaces } from '../../src/helpers/rank.helper.ts';
import type { RankedPlace } from '../../src/models/ranked-place.model.ts';
import type { Voice } from '../../src/models/voice.model.ts';
import { TODAY, gemReportsBy, place, placesSelling, price, voice } from '../fixtures/evidence.fixture.ts';

const CONTEXT = { today: TODAY, visitorGuides: ['visit-one', 'visit-two'] };

function rankOne(...voices: readonly Voice[]): RankedPlace | undefined {
  return rankPlaces([place('here', { voices })], CONTEXT)[0];
}

const against = (publisher: string): Voice => voice(publisher, { opinion: 'against', praises: [] });

describe('rankPlaces', () => {
  // From one place in ten: the odds are 1 to 9, and each voice makes them three times better.
  it.each([
    ['one voice', [voice('a')], 0.25],
    ['two voices', [voice('a'), voice('b')], 0.5],
    ['three voices', [voice('a'), voice('b'), voice('c')], 0.75],
    ['two voices for it and one against', [voice('a'), voice('b'), against('c')], 0.25],
    ['the same site twice', [voice('a'), voice('a', { url: 'https://a.example/again' })], 0.25],
  ])('Given %s, When the place is ranked, Then its score is what the odds say', (_, voices, expected) => {
    expect(rankOne(...voices)?.score).toBeCloseTo(expected, 10);
  });

  it.each([
    ['one person', [], 1, 0.122, 'low'],
    ['three people', [], 3, 0.147, 'low'],
    ['seven people', [], 7, 0.177, 'low'],
    ['a thousand phones of one owner', [], 1000, 0.177, 'low'],
    ['three people and a site', [voice('a')], 3, 0.341, 'medium'],
    ['seven people and two sites', [voice('a'), voice('b')], 7, 0.659, 'high'],
  ])('Given a place reported by %s, When it is ranked, Then they count less than a site', (...given) => {
    const [, voices, people, score, certainty] = given;
    const [ranked] = rankPlaces([place('here', { voices, gemReports: gemReportsBy(people) })], CONTEXT);

    expect(ranked?.score).toBeCloseTo(score, 3);
    expect(ranked?.certainty).toBe(certainty);
  });

  it('Given a place that a site criticises and a thousand people report, When it is ranked, Then it is left out', () => {
    const here = place('here', { voices: [against('a')], gemReports: gemReportsBy(1000) });

    expect(rankPlaces([here], CONTEXT)).toEqual([]);
  });

  it.each([
    ['no voice', []],
    ['a voice that only names it', [voice('a', { opinion: 'neutral' })]],
    ['as much praise as criticism', [voice('a'), against('b')]],
    ['more criticism than praise', [voice('a'), against('b'), against('c')]],
    ['only a guide for visitors', [voice('visit-one')]],
  ])('Given %s, When the place is ranked, Then it is left out', (_, voices) => {
    expect(rankOne(...voices)).toBeUndefined();
  });

  it.each([
    ['no guide for visitors', [], 0.25],
    ['one of the two guides', [voice('visit-one', { opinion: 'neutral' })], 0.25 * Math.SQRT1_2],
    ['both guides', [voice('visit-one'), against('visit-two')], 0.125],
  ])('Given a place named by %s, When it is ranked, Then it goes down with its fame', (_, visitors, expected) => {
    expect(rankOne(voice('a'), ...visitors)?.score).toBeCloseTo(expected, 10);
  });

  it('Given a city where no guide for visitors was read, When a place is ranked, Then its fame changes nothing', () => {
    const ranked = rankPlaces([place('here', { voices: [voice('a')] })], { today: TODAY, visitorGuides: [] });

    expect(ranked.map(({ score }) => score)).toEqual([expect.closeTo(0.25, 10)]);
  });

  it.each([
    ['one voice', [voice('a')], 'low'],
    ['a precise voice and a generic one', [voice('a'), voice('b', { praises: [] })], 'medium'],
    ['two voices', [voice('a'), voice('b')], 'medium'],
    ['two precise voices and a generic one', [voice('a'), voice('b'), voice('c', { praises: [] })], 'high'],
    ['two voices for it and one against', [voice('a'), voice('b'), against('c')], 'high'],
  ])('Given %s, When the place is ranked, Then it says how sure it is', (_, voices, expected) => {
    expect(rankOne(...voices)?.certainty).toBe(expected);
  });

  it('Given a ranked place, When its reasons are shown, Then they are all there', () => {
    const [praise, generic, guide] = [voice('a'), voice('b', { praises: [] }), voice('visit-two')];
    const complaint = voice('c', { opinion: 'against', date: '2022-06-25' });
    const here = place('here', {
      voices: [guide, complaint, generic, praise],
      gemReports: gemReportsBy(1),
      prices: [price(6)],
    });

    const [ranked] = rankPlaces([here, ...placesSelling(10, 11, 12, 13, 14)], CONTEXT);

    // 1.7 for it and half against: the odds are 3 ** 1.2 to 9. Half the usual price makes up for the guide that names it.
    expect(ranked?.score).toBeCloseTo(0.293, 3);
    expect(ranked).toMatchObject({
      id: 'here',
      certainty: 'high',
      recommendedBy: [praise, generic],
      criticisedBy: [complaint],
      gemReports: 1,
      prices: [{ ...price(6), usual: 12 }],
      knownToVisitorsFrom: ['visit-two'],
    });
  });

  it('Given places in any order, When they are ranked, Then the best is first and equal ones go by id', () => {
    const best = place('z', { voices: [voice('a'), voice('b')] });
    const [first, second] = [place('m', { voices: [voice('a')] }), place('n', { voices: [voice('b')] })];
    const ids = (ranked: readonly RankedPlace[]): string[] => ranked.map(({ id }) => id);

    expect(ids(rankPlaces([second, first, best], CONTEXT))).toEqual(['z', 'm', 'n']);
    expect(ids(rankPlaces([first, best, second], CONTEXT))).toEqual(['z', 'm', 'n']);
  });
});
