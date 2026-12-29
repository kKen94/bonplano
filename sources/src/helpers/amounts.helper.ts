import { AMOUNT } from '../constants/judging.ts';
import type { WrittenAmount } from '../models/written-amount.model.ts';

/**
 * Finds the amounts of money that a text writes, the lowest first: "€ 30", "12,50 euro", and both of "dai 25 ai 30 euro".
 *
 * @param currency its code, as "EUR". How people write it comes from there.
 * @param language the one of the city: its pages may be in English too.
 */
export function amountsIn(text: string, currency: string, language: string): readonly WrittenAmount[] {
  const { between, number, widest } = AMOUNT;
  const sign = `(?:${signsOf(currency, language).join('|')})`;
  const one = `(?<=${sign}\\s*)${number}|${number}(?=\\s*${sign})`;
  const either = `(?:${sign}\\s*)?${number}(?:\\s*${sign})?`;
  const amounts = new Map<number, WrittenAmount>();

  for (const amount of numbersIn(text, one)) {
    amounts.set(amount, { amount, upTo: null });
  }

  for (const [two] of text.matchAll(new RegExp(`${either}(?:${between})${either}`, 'giu'))) {
    const both = numbersIn(two, number);
    const [low, high] = [Math.min(...both), Math.max(...both)];

    // Often only one of them has its sign.
    if (new RegExp(sign, 'iu').test(two)) {
      amounts.set(high, amounts.get(high) ?? { amount: high, upTo: null });
      amounts.set(low, { amount: low, upTo: high > low && high <= low * widest ? high : null });
    }
  }

  return [...amounts.values()].filter(({ amount }) => amount > 0).sort((a, b) => a.amount - b.amount);
}

function numbersIn(text: string, pattern: string): readonly number[] {
  return Array.from(text.matchAll(new RegExp(pattern, 'giu')), ([written]) => toNumber(written));
}

/** How a currency is written: "€", "EUR", "euro" and "euros". Of "US dollars" and "złoty polski" people write one word. */
function signsOf(currency: string, language: string): readonly string[] {
  const signs = [language, 'en'].flatMap(locale => {
    return (['narrowSymbol', 'code', 'name'] as const).flatMap(currencyDisplay => {
      const format = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        currencyDisplay,
        minimumFractionDigits: 0,
      });

      return AMOUNT.counts.flatMap(count => format.formatToParts(count).filter(({ type }) => type === 'currency'));
    });
  });

  return [...new Set(signs.flatMap(({ value }) => value.split(/\s/u)))].map(sign => {
    const written = sign.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`);

    // "euro" is not in "europeo". Where nobody writes spaces, as in Japanese, there is always a letter beside it.
    return /^\p{Cased_Letter}+$/u.test(sign) ? `(?<!\\p{Letter})${written}(?!\\p{Letter})` : written;
  });
}

/** Three digits after a point are thousands, and one or two are cents, whatever the language. */
function toNumber(written: string): number {
  return AMOUNT.thousands.test(written) ? Number(written.replaceAll(/\D/g, '')) : Number(written.replace(',', '.'));
}
