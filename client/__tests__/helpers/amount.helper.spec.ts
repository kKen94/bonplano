import { currencyComesFirst, formatAmount, formatMoney } from '@/helpers/amount.helper';

describe('the way a language writes money', () => {
  it.each([
    ['en', '1,200', true, '€1,200'],
    // The space before the currency is one that does not break the line.
    ['it', '1.200', false, '1.200\u00a0€'],
  ])(
    'Given "%s", When 1200 euros are written, Then the number is %s, the currency first is %s, and together: %s',
    (language, number, first, together) => {
      expect(formatAmount(1200, language)).toBe(number);
      expect(currencyComesFirst(language)).toBe(first);
      expect(formatMoney(1200, language)).toBe(together);
    },
  );
});
