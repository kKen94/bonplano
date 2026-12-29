import { describe, expect, it } from 'vitest';
import { findNames } from '../../src/helpers/find-names.helper.ts';
import { writtenNames } from '../../src/helpers/written-names.helper.ts';
import { onMap } from '../fixtures/city.fixture.ts';
import { mapWith } from '../fixtures/map.fixture.ts';

const NAMES = writtenNames(
  mapWith({
    x1: onMap('Osteria della Zabariona'),
    x2: onMap('Oltre'),
    x3: onMap("Ling's"),
    x4: onMap('The man and the sea'),
    x5: onMap('Forno Brisa'),
    x6: onMap('Forno Brisa Centro'),
  }),
  [],
);

describe('findNames', () => {
  it.each([
    ['the whole name', "All'Osteria della Zabariona si mangia bene.", 'Osteria della Zabariona'],
    ['a part of it', 'Si mangia bene dalla Zabariona.', 'Zabariona'],
    ['the longest that fits', 'Il pane di Forno Brisa Centro.', 'Forno Brisa Centro'],
    ['the shorter one, when the page writes that', 'Il pane di Forno Brisa e basta.', 'Forno Brisa'],
    ['a name with a sign', 'I ravioli di Ling’s.', 'Ling’s'],
  ])('Given a page with %s, When it is read, Then it is found where it is', (_, text, expected) => {
    expect(findNames(text, NAMES).map(({ from, to }) => text.slice(from, to))).toEqual([expected]);
  });

  it('Given a page that names nobody, When it is read, Then there is nothing', () => {
    expect(findNames('Una zabaione e un forno.', NAMES)).toEqual([]);
  });

  it.each([
    ['Da Oltre si mangia bene', true],
    ['e oltre a questo', false],
    ['i ravioli di Ling’s', true],
    ['the man and the Sea', true],
    ['the man and the sea', false],
  ])('Given "%s", When it is read, Then whether it is written as a name is %s', (text, expected) => {
    expect(findNames(text, NAMES).map(({ isCapital }) => isCapital)).toEqual([expected]);
  });

  it.each([
    ['Mangiare\nOltre\nBuono', true],
    ['3. Oltre (via Majani 1)', true],
    ['Oltre – via Majani 1', true],
    ['si va al caffè Oltre stasera', true],
    ['Oltre il ponte', false],
    ['si va da Oltre', false],
  ])('Given "%s", When it is read, Then whether something says that it is a place is %s', (text, expected) => {
    expect(findNames(text, NAMES).map(({ isIntroduced }) => isIntroduced)).toEqual([expected]);
  });
});
