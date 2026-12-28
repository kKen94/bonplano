import { describe, expect, it } from 'vitest';
import { chanceOfBeingOpen, expectedQuality, isOpenFor, isWorthATry } from '../../src/helpers/opening.helper.ts';
import { span } from '../fixtures/evening.fixture.ts';

const LUNCH_AND_DINNER = [span('12:00', '15:00'), span('19:00', '23:00')];

describe('isOpenFor', () => {
  it.each([
    ['in the middle of the opening hours', span('20:00', '21:30'), LUNCH_AND_DINNER, true],
    ['as long as the opening hours', span('19:00', '23:00'), LUNCH_AND_DINNER, true],
    ['that starts before the place opens', span('18:45', '20:15'), LUNCH_AND_DINNER, false],
    ['that ends after the place closes', span('22:00', '23:30'), LUNCH_AND_DINNER, false],
    ['across the closing of the afternoon', span('14:30', '19:30'), LUNCH_AND_DINNER, false],
    ['after midnight, before the place closes', span('24:15', '25:30'), [span('18:00', '26:00')], true],
    ['to a place that is closed all day', span('20:00', '21:30'), [], false],
  ])(
    'Given a visit %s, When it is checked, Then the place is open for all of it or not',
    (_, visit, open, expected) => {
      expect(isOpenFor(visit, open)).toBe(expected);
    },
  );
});

describe('isWorthATry', () => {
  it.each([
    ['whose hours nobody knows, when three in ten of the others are open', null, 0.3, true],
    ['whose hours nobody knows, when fewer are', null, 0.29, false],
    ['whose hours are known, whatever the others do', LUNCH_AND_DINNER, 0, true],
  ])('Given a place %s, When it is looked at, Then it can be proposed or not', (_, open, chance, expected) => {
    expect(isWorthATry(open, chance)).toBe(expected);
  });
});

describe('expectedQuality', () => {
  // On a public holiday three places in four do what they do on the other days.
  it.each([
    ['surely open', LUNCH_AND_DINNER, false, 80],
    ['open on the other days, and today is a holiday', LUNCH_AND_DINNER, true, 60],
    ['open one time in two, for all that is known', null, false, 40],
    ['open one time in two on the other days, and today is a holiday', null, true, 30],
  ])('Given a place that is %s, When it is valued, Then it is worth %#', (_, open, maybeClosed, expected) => {
    expect(expectedQuality({ open, maybeClosed, quality: 80 }, 0.5)).toBe(expected);
  });
});

describe('chanceOfBeingOpen', () => {
  const visit = span('20:00', '21:30');
  const [open, closed, unknown] = [{ open: LUNCH_AND_DINNER }, { open: [] }, { open: null }];

  // Three open in four before anybody looks, and then every place whose hours are known.
  it.each([
    ['nobody knows any hours', [unknown, unknown], 3 / 4],
    ['four are open', [open, open, open, open], 7 / 8],
    ['four are closed', [closed, closed, closed, closed], 3 / 8],
    ['one is open, one is closed and one is not known', [open, closed, unknown], 4 / 6],
  ])('Given places of which %s, When one has no hours, Then its chance is like theirs', (_, places, expected) => {
    expect(chanceOfBeingOpen(visit, places)).toBeCloseTo(expected, 10);
  });
});
