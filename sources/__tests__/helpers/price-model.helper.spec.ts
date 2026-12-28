import { describe, expect, it } from 'vitest';
import { effectOf, fitPriceModel } from '../../src/helpers/price-model.helper.ts';
import type { FeaturedPrice } from '../../src/models/price-model.model.ts';

function prices(count: number, price: number, ...features: readonly string[]): FeaturedPrice[] {
  return Array.from({ length: count }, () => ({ price, features }));
}

describe('fitPriceModel', () => {
  it('Given beds that cost twice as much as others, When the prices are explained, Then the size tells it', () => {
    const model = fitPriceModel([...prices(95, 100, 'small'), ...prices(95, 200, 'large')]);

    // The middle is at 141, and 95 prices count for 95 / 100 of what they say, on either side of it.
    expect(Math.exp(model.base)).toBeCloseTo(100 * Math.SQRT2, 6);
    expect(effectOf(model, 0, 'large')).toBeCloseTo(Math.SQRT2 ** 0.95, 6);
    expect(effectOf(model, 0, 'small')).toBeCloseTo(Math.SQRT2 ** -0.95, 6);
  });

  it('Given large beds that are mostly in the dear district, When prices are explained, Then each has its part', () => {
    const model = fitPriceModel([
      ...prices(100, 100, 'small', 'cheap'),
      ...prices(30, 150, 'small', 'dear'),
      ...prices(30, 200, 'large', 'cheap'),
      ...prices(100, 300, 'large', 'dear'),
    ]);

    // Side by side the large ones cost three times as much. It is twice for the size, and half more for the district.
    expect(effectOf(model, 0, 'large') / effectOf(model, 0, 'small')).toBeCloseTo(2, 0);
    expect(effectOf(model, 1, 'dear') / effectOf(model, 1, 'cheap')).toBeCloseTo(1.5, 0);
  });

  it('Given one price alone for a district, When it is explained, Then it is hardly believed', () => {
    const model = fitPriceModel([...prices(50, 100, 'usual'), ...prices(1, 800, 'dear')]);

    // One price counts for a sixth of what it says: eight times to the power of a sixth.
    expect(effectOf(model, 0, 'dear')).toBeCloseTo(8 ** (1 / 6), 6);
  });

  it('Given a few absurd prices, When the others are explained, Then nothing changes', () => {
    const usual = [...prices(95, 100, 'small'), ...prices(95, 200, 'large')];
    const model = fitPriceModel([...usual, ...prices(5, 90_000, 'small'), ...prices(5, 90_000, 'large')]);

    expect(effectOf(model, 0, 'large') / effectOf(model, 0, 'small')).toBeCloseTo(2, 0);
  });

  it('Given no prices, When something is asked of them, Then nothing is known', () => {
    expect(effectOf(fitPriceModel([]), 0, 'small')).toBe(1);
  });
});

describe('effectOf', () => {
  it('Given a district that nobody has seen, When its effect is asked, Then it changes nothing', () => {
    expect(effectOf(fitPriceModel(prices(10, 100, 'small')), 0, 'elsewhere')).toBe(1);
  });
});
