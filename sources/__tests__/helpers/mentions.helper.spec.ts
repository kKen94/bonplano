import { describe, expect, it } from 'vitest';
import { findMentions } from '../../src/helpers/mentions.helper.ts';
import { writtenNames } from '../../src/helpers/written-names.helper.ts';
import type { Article } from '../../src/models/article.model.ts';
import type { Mention } from '../../src/models/mention.model.ts';
import { pageOf, onMap } from '../fixtures/city.fixture.ts';
import { mapWith } from '../fixtures/map.fixture.ts';

const MAP = mapWith({
  x1: onMap('Da Vito'),
  x2: onMap('Oltre', { 'addr:street': 'Via Augusto Majani' }),
  x3: onMap('Porta Galliera'),
  x4: onMap('Il Ponte', { 'addr:street': 'Via Porta Galliera' }),
  x5: onMap('Il Ponte', { 'addr:street': 'Via Larga' }),
  x7: onMap('Dante', { 'addr:street': 'Via Larga' }),
  // Nobody can look for a place without a name.
  x6: { ...onMap(''), tags: { alt_name: 'Osteria da Nessuno' } },
});

describe('findMentions', () => {
  function article(text: string): Article {
    return { url: pageOf('a-guide'), title: 'Where to eat', date: null, author: null, text };
  }

  function mentionsIn(...texts: readonly string[]): readonly Mention[] {
    return findMentions(texts.map(article), writtenNames(MAP, []), MAP);
  }

  it('Given a page that names a place, When it is read, Then there is what it says around the name', () => {
    expect(mentionsIn('Da Vito si mangia bene.')).toEqual([
      {
        place: 'x1',
        name: 'Da Vito',
        article: { url: pageOf('a-guide'), title: 'Where to eat', date: null, author: null },
        text: 'Da Vito si mangia bene.',
        isAbout: true,
      },
    ]);
  });

  it.each([
    ['begins a line', 'Dove andare\nDa Vito si mangia bene.', true],
    ['begins a line after its number', 'Dove andare\n12) Da Vito, in centro', true],
    ['comes back', 'Si mangia bene Da Vito. Se è chiuso, Da Vito riapre domani.', true],
    ['is there once, in the middle of a line', 'Si mangia bene Da Vito.', false],
  ])('Given a name that %s, When the page is read, Then whether it is about it is told', (_, text, expected) => {
    expect(mentionsIn(text).map(({ isAbout }) => isAbout)).toEqual([expected]);
  });

  it('Given a page with the name in its title, When it is read, Then it is about it', () => {
    const [mention] = findMentions(
      [{ ...article('Si mangia bene Da Vito.'), title: 'La trattoria «da Vito» | A guide' }],
      writtenNames(MAP, []),
      MAP,
    );

    expect(mention?.isAbout).toBe(true);
  });

  it('Given a long page, When it is read, Then there is what is near the name, from the beginning of a word', () => {
    const far = 'parola '.repeat(200);
    const [mention] = mentionsIn(`${far}Da Vito è buono, Da Vito sì. ${far}`);

    expect(mention?.text).toMatch(/^parola .* Da Vito è buono, Da Vito sì\. parola /);
    expect(mention?.text.length).toBeGreaterThan(1300);
    expect(mention?.text.length).toBeLessThanOrEqual(600 + 'Da Vito'.length + 800);
  });

  it('Given a page that goes back to a place, When it is read, Then there is what is near both names, and no more', () => {
    const far = 'parola '.repeat(200);
    const [mention] = mentionsIn(`${far}Un elenco: Da Vito. ${far}Ancora Da Vito, buono. ${far}E Da Vito.`);
    const parts = mention?.text.split('\n[…]\n') ?? [];

    expect(parts).toHaveLength(2);
    expect(parts[0]).toMatch(/^parola .* Un elenco: Da Vito\. parola /);
    expect(parts[1]).toMatch(/^parola .* Ancora Da Vito, buono\. parola /);
    expect(mention?.text.length).toBeLessThan(2000);
  });

  it('Given a page that soon goes back to a place, When it is read, Then there is all that is between the two', () => {
    const text = `Da Vito. ${'parola '.repeat(80)}Ancora Da Vito, buono.`;

    expect(mentionsIn(text)[0]?.text).toBe(text);
  });

  it.each([
    ['has a line of its own', 'Dove mangiare\nOltre\nSi mangia bene.', ['x2']],
    ['is beside its street', 'Si mangia bene da Oltre, in via Augusto Majani.', ['x2']],
    ['is only a word', 'Oltre al pane c’è il vino.', []],
  ])('Given a name of one word that %s, When the page is read, Then the places are %o', (_, text, expected) => {
    expect(mentionsIn(text).map(({ place }) => place)).toEqual(expected);
  });

  it('Given a name that is the one of a street too, When a page has it, Then it has to be introduced', () => {
    expect(mentionsIn('Siamo in Porta Galliera a piedi.')).toEqual([]);
    expect(mentionsIn('Da vedere\nPorta Galliera\nÈ bella.').map(({ place }) => place)).toEqual(['x3']);
  });

  it('Given a name that the pages often write as words, When one has it with a capital letter, Then it is still a doubt', () => {
    const words = 'si passa da vito, e da vito si torna, e da vito si resta';

    expect(mentionsIn(words, 'Si mangia bene Da Vito stasera')).toEqual([]);
    expect(mentionsIn(words, 'Dove\nDa Vito\nBuono').map(({ place }) => place)).toEqual(['x1']);
  });

  it('Given a name of one word that is seldom introduced, When a page introduces it, Then it takes its street too', () => {
    const poet = 'Qui visse Dante. '.repeat(20);

    expect(mentionsIn('Dove mangiare\nDante\nBuono').map(({ place }) => place)).toEqual(['x7']);
    expect(mentionsIn(poet, 'I grandi\nDante\nBuono')).toEqual([]);
    expect(mentionsIn(poet, 'Dove\nDante, in via Larga 3\nBuono').map(({ place }) => place)).toEqual(['x7']);
  });

  it('Given two places with the same name, When a page writes the street of one, Then it is that one', () => {
    expect(mentionsIn('Si mangia bene a Il Ponte (via Larga 3)').map(({ place }) => place)).toEqual(['x5']);
    expect(mentionsIn('Si mangia bene a Il Ponte stasera').map(({ place }) => place)).toEqual(['x4']);
  });

  describe('of a name that more than one place can be called by', () => {
    const OTHERS = mapWith({
      x1: onMap('Osteria della Zabariona', { 'addr:street': 'Via Larga' }),
      x2: onMap('Caffè della Zabariona'),
      x3: onMap('Della Zabariona'),
      y1: onMap('Osteria della Fortuna'),
      y2: onMap('Caffè della Fortuna'),
      z1: onMap("Osteria dell'Orsa Maggiore"),
      z2: onMap('Osteria dell’Orsa maggiore'),
    });

    it.each([
      ['is called just so', 'Si mangia bene Dalla Zabariona, o Della Zabariona.', ['x3']],
      ['is in the street that it writes', 'Si mangia bene Della Zabariona, in via Larga 3.', ['x1']],
      ['is called just so, and not the one in full', "L'Osteria della Zabariona e Della Zabariona.", ['x1', 'x3']],
      ['nobody can tell from the others', 'Si mangia bene Della Fortuna.', []],
      ['the map has twice', "Si mangia bene Dell'Orsa Maggiore.", ['z1']],
    ])('Given the place that %s, When a page is read, Then the places are %o', (_, text, expected) => {
      const found = findMentions([article(text)], writtenNames(OTHERS, []), OTHERS);

      expect(found.map(({ place }) => place)).toEqual(expected);
    });

    it('Given a page that names one of them in full, When it goes back to it with less words, Then it is that one', () => {
      const text = "L'Osteria della Fortuna è antica. Si mangia bene Della Fortuna.";

      // It is there twice.
      expect(findMentions([article(text)], writtenNames(OTHERS, []), OTHERS)).toMatchObject([
        { place: 'y1', isAbout: true },
      ]);
    });
  });

  it('Given a place that the map calls only in another way, When a page names it, Then it has no name to show', () => {
    expect(mentionsIn('Si mangia bene Da Nessuno.').map(({ name }) => name)).toEqual(['']);
  });
});
