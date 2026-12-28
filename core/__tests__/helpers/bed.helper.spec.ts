import { describe, expect, it } from 'vitest';
import { isBedFor } from '../../src/helpers/bed.helper.ts';
import type { StayKind } from '../../src/models/stay-kind.model.ts';
import { request, stay } from '../fixtures/evening.fixture.ts';

const KINDS = ['home', 'hotel', 'guesthouse', 'room'] as const;

describe('isBedFor', () => {
  it.each<[string, readonly StayKind[], readonly StayKind[]]>([
    ['a hotel', ['hotel'], ['hotel']],
    ['a home of their own or a hotel', ['home', 'hotel'], ['home', 'hotel']],
    ['any place where nobody else lives', ['home', 'hotel', 'guesthouse'], ['home', 'hotel', 'guesthouse']],
    ['anything', [], KINDS],
  ])(
    'Given somebody who wants %s, When there is a bed of each kind, Then the others are not for them',
    (_, asked, ok) => {
      const suited = KINDS.filter(kind => isBedFor(stay(kind, { kind }), request({ stayKinds: asked })));

      expect(suited).toEqual(ok);
    },
  );

  it.each([
    ['as many as they are', 3, true],
    ['one more', 4, true],
    ['one less', 2, false],
  ])('Given three people, When a bed is for %s, Then whether it is for them is known', (_, sleeps, expected) => {
    expect(isBedFor(stay('stay', { sleeps }), request({ people: 3 }))).toBe(expected);
  });

  it('Given a bed they do not want, When it is the right one all the same, Then it is not for them', () => {
    expect(isBedFor(stay('taken'), request({ without: ['taken'] }))).toBe(false);
  });
});
