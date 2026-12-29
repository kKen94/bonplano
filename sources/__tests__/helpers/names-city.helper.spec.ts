import { describe, expect, it } from 'vitest';
import { isInCity, namesCity } from '../../src/helpers/names-city.helper.ts';

describe('namesCity', () => {
  it.each([
    ['/bologna/dove-mangiare', true],
    ['Un sabato a BOLOGNA, tra i portici', true],
    ['Malmö, o Malmo', false],
    ['/ragu-alla-bolognese', false],
    ['', false],
  ])('Given %j, When Bologna is looked for, Then it is there: %s', (text, isThere) => {
    expect(namesCity(text, ['Bologna'])).toBe(isThere);
  });

  it('Given a city with many names, When one is there, Then it is that city, with its accents or without', () => {
    expect(namesCity('Three days in Malmo', ['Copenhagen', 'Malmö'])).toBe(true);
    expect(namesCity('Three days in Malmo', [])).toBe(false);
  });
});

describe('isInCity', () => {
  it.each([
    ['Da Vito, via Musolesi 9, Bologna. Chiuso il lunedì.', true],
    ['Da Vito, 40138 Bologna', true],
    ['A Bologna si mangia bene, e Bologna lo sa', true],
    ['Lo chef è nato a Bologna, e cucina a Verona', false],
    ['Da Vito, via Musolesi 9, Verona', false],
  ])('Given a page that says %j, When Bologna is looked for, Then it is about somewhere there: %s', (text, isThere) => {
    expect(isInCity(text, ['Bologna'])).toBe(isThere);
  });

  it('Given a city with two names, When a page has each of them once, Then that is not enough', () => {
    expect(isInCity('Da Firenze, che gli inglesi chiamano Florence', ['Firenze', 'Florence'])).toBe(false);
  });
});
