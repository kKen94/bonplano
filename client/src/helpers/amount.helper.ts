import { CURRENCY } from '@/constants/budget';

/**
 * Writes an amount as the reader's language does: 1200 is "1,200" in English and "1.200" in Italian.
 *
 * @param amount a whole amount.
 * @param language the language of the app, for example "it".
 * @returns the amount, always with its separators, and without the currency.
 */
export function formatAmount(amount: number, language: string): string {
  // Italian leaves four digits without a separator, "1200", unless it is asked for one.
  return new Intl.NumberFormat(language, { maximumFractionDigits: 0, useGrouping: true }).format(amount);
}

/**
 * Writes an amount with its currency, as the reader's language does: "€1,200" in English, "1.200 €" in Italian.
 *
 * @param amount a whole amount.
 * @param language the language of the app.
 * @returns the amount and the currency, to be read in a sentence of its own.
 */
export function formatMoney(amount: number, language: string): string {
  return new Intl.NumberFormat(language, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(amount);
}

/**
 * Says on which side of a number a language writes the currency: "€200" in English, "200 €" in Italian.
 *
 * @param language the language of the app.
 * @returns true when the currency comes first.
 */
export function currencyComesFirst(language: string): boolean {
  return !/^\d/.test(new Intl.NumberFormat(language, { style: 'currency', currency: CURRENCY }).format(1));
}
