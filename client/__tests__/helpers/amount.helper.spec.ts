import { currencyComesFirst, formatAmount, formatChange, formatMoney, formatPrice } from '@/helpers/amount.helper';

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

  it.each([
    [12, 'en', '€12'],
    [12.5, 'en', '€12.50'],
    [1200.5, 'it', '1.200,50\u00a0€'],
  ])('Given a price of %d, When it is written in "%s", Then the cents are there when there are some: %s', (...row) => {
    const [amount, language, expected] = row;

    expect(formatPrice(amount, language)).toBe(expected);
  });

  it.each([
    [12, '+€12'],
    [-8, '−€8'],
  ])('Given a difference of %i, When it is written, Then it says on which side it is: %s', (amount, expected) => {
    expect(formatChange(amount, 'en')).toBe(expected);
  });
});
