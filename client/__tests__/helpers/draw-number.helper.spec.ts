import { readReport } from 'core';
import { drawNumber } from '@/helpers/draw-number.helper';

describe('drawNumber', () => {
  it('Given a report, When its number is drawn, Then whoever receives it takes it, and the next one has another', () => {
    const [first, second] = [drawNumber(), drawNumber()];

    expect(readReport({ kind: 'city', id: first, city: 'n2' }, '2027-01-13')).toEqual({
      kind: 'city',
      id: first,
      city: 'n2',
    });
    expect(second).not.toBe(first);
  });
});
