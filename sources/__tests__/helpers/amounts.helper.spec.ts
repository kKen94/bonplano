import { describe, expect, it } from 'vitest';
import { amountsIn } from '../../src/helpers/amounts.helper.ts';

describe('amountsIn', () => {
  it.each([
    ['Il conto è di 30 euro', [30]],
    ['Menù a € 25, bevande escluse', [25]],
    ['Un piatto 12,50€ e un calice 4.5 €', [4.5, 12.5]],
    ['30 EUR a testa, 30 euro', [30]],
    ['You spend about 35 euros', [35]],
    ['Coperto 0 €', []],
    ['Aperto dal 1950, in via Roma 12', []],
    ['Un locale europeo, 20 europei a cena', []],
    ['Una cena da 1.200 €', [1200]],
    ['Nel 2015 120 euro', [120]],
    ['Aperto 19-23, si spendono 30 euro', [30]],
  ])('Given %j, When its amounts are looked for, Then they are %o', (text, expected) => {
    expect(amountsIn(text, 'EUR', 'it').map(({ amount }) => amount)).toEqual(expected);
  });

  it.each([
    ['Dai 25 ai 30 euro', 25, 30],
    ['Si spende tra i 25 e i 30 euro', 25, 30],
    ['25-30 €', 25, 30],
    ['€ 25/30', 25, 30],
    ['€ 25 – € 30', 25, 30],
    ['25€-30€', 25, 30],
    ['From 25 to 30 euros', 25, 30],
  ])(
    'Given %j, When its amounts are looked for, Then there are both, and one goes up to the other',
    (text, low, high) => {
      expect(amountsIn(text, 'EUR', 'it')).toEqual([
        { amount: low, upTo: high },
        { amount: high, upTo: null },
      ]);
    },
  );

  it('Given the same amount twice, When it is looked for, Then it goes nowhere', () => {
    expect(amountsIn('30-30 €', 'EUR', 'it')).toEqual([{ amount: 30, upTo: null }]);
  });

  it.each(['2 per 30 euro', '30 o 2 euro'])(
    'Given two amounts too far apart, as in %j, When they are looked for, Then neither goes up to the other',
    text => {
      expect(amountsIn(text, 'EUR', 'it')).toEqual([
        { amount: 2, upTo: null },
        { amount: 30, upTo: null },
      ]);
    },
  );

  it('Given an amount that is there alone too, When it is looked for, Then the other end is not lost', () => {
    expect(amountsIn('Dai 25 ai 30 euro. Menù a 25 euro', 'EUR', 'it')[0]).toEqual({ amount: 25, upTo: 30 });
  });

  it.each([
    ['GBP', 'en', 'A main is £18, a pint 6 pounds', [6, 18]],
    ['USD', 'en', '$12 for a burger, or 15 dollars', [12, 15]],
    ['CZK', 'cs', 'Oběd za 180 Kč, večeře 1 200 Kč', [180, 1200]],
    ['CHF', 'de', 'Ein Menü für CHF 35', [35]],
    ['JPY', 'ja', 'ランチは1,200円から、夜は4000円〜5000円くらい', [1200, 4000, 5000]],
    ['PLN', 'pl', 'Obiad za 45 zł, kolacja 60 złotych, kawa 2 złote', [2, 45, 60]],
  ])(
    'Given a city that pays in %s, When its pages are read, Then its amounts are found',
    (currency, language, text, expected) => {
      expect(amountsIn(text, currency, language).map(({ amount }) => amount)).toEqual(expected);
    },
  );
});
