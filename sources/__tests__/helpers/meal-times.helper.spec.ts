import { describe, expect, it } from 'vitest';
import { mealTimes } from '../../src/helpers/meal-times.helper.ts';

/** So many restaurants with the same hours. */
function restaurants(count: number, hours: string): string[] {
  return Array.from({ length: count }, () => hours);
}

describe('mealTimes', () => {
  it('Given the hours of the restaurants of Bologna, When its meals are worked out, Then they are as it has them', () => {
    // They open at twelve and close at eleven.
    expect(mealTimes(restaurants(20, 'Mo-Su 12:00-14:30, 19:00-23:00'))).toEqual({
      breakfast: { earliest: 480, usual: 540, latest: 570 },
      morning: { earliest: 570, usual: 600, latest: 690 },
      lunch: { earliest: 750, usual: 780, latest: 840 },
      afternoon: { earliest: 870, usual: 930, latest: 1020 },
      dinner: { earliest: 1140, usual: 1200, latest: 1260 },
      evening: { earliest: 1200, usual: 1200, latest: 1380 },
    });
  });

  it('Given restaurants that open and close late, When the meals are worked out, Then who lives there eats late', () => {
    const hours = [...restaurants(12, 'Mo-Su 13:00-16:00, 20:30-24:00'), ...restaurants(9, 'Mo-Su 13:30-23:45')];

    expect(mealTimes(hours)).toMatchObject({ lunch: { usual: 840 }, dinner: { usual: 1260 } });
  });

  it('Given a median between two half hours, When the meals are worked out, Then they are rounded', () => {
    expect(mealTimes(restaurants(20, 'Mo-Su 11:40-14:30, 18:00-22:10'))).toMatchObject({
      lunch: { usual: 750 },
      dinner: { usual: 1140 },
    });
  });

  it('Given places that are not open for a meal, When the meals are worked out, Then they do not count', () => {
    const others = [
      // For breakfast, and only for lunch.
      ...restaurants(30, 'Mo-Su 07:00-15:00'),
      // Closed that day, and hours that nobody can read.
      ...restaurants(30, 'Mo-Su 12:00-23:30; Th off'),
      ...restaurants(30, 'by appointment'),
    ];
    const usual = restaurants(20, 'Mo-Su 12:00-14:30, 19:00-23:00');

    expect(mealTimes([...others, ...usual])).toEqual(mealTimes(usual));
  });

  it.each([
    ['few restaurants', restaurants(19, 'Mo-Su 12:00-14:30, 19:00-23:00')],
    ['many that are open only for dinner', restaurants(40, 'Mo-Su 19:00-23:00')],
    ['many that are open only for lunch', restaurants(40, 'Mo-Su 12:00-14:30')],
    ['no restaurant', []],
  ])('Given %s, When the meals are worked out, Then nobody knows them', (_, hours) => {
    expect(mealTimes(hours)).toBeNull();
  });
});
