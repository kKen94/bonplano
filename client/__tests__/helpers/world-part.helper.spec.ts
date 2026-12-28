import { WORLD_PARTS } from '@/constants/world';
import { beginningsOf, partOf } from '@/helpers/world-part.helper';

describe('the parts of the list of the world', () => {
  it.each([
    ['Bologna', 'bol'],
    ['Łódź', 'lod'],
    ["L'Aquila", 'laq'],
    ['La Spezia', 'las'],
    ['東京', '東京'],
    ['Y', 'y'],
  ])('Given "%s", When somebody types "%s", Then they are in the same part', (name, typed) => {
    expect(partOf(typed)).toBe(partOf(name));
    expect(partOf(name)).toBeGreaterThanOrEqual(0);
    expect(partOf(name)).toBeLessThan(WORLD_PARTS);
  });

  it('Given two names that begin in another way, When their parts are worked out, Then they are not the same', () => {
    expect(partOf('Bologna')).not.toBe(partOf('Milano'));
  });

  it.each([
    ['Bologna', ['bologna']],
    ["L'Aquila", ['laquila', 'aquila']],
    ['San Giovanni in Persiceto', ['sangiovanniinpersiceto', 'giovanni', 'persiceto']],
  ])('Given "%s", When somebody writes it, Then they can begin with: %j', (name, expected) => {
    expect(beginningsOf(name)).toEqual(expected);
  });
});
