import { describe, expect, it } from 'vitest';
import { useOnMap } from '../../src/helpers/use-on-map.helper.ts';
import { onMap } from '../fixtures/city.fixture.ts';

describe('useOnMap', () => {
  it.each([
    [{ amenity: 'restaurant' }, 'restaurant'],
    [{ amenity: 'fast_food' }, 'street-food'],
    [{ amenity: 'pub' }, 'bar'],
    [{ shop: 'pastry' }, 'breakfast'],
    [{ amenity: 'place_of_worship', historic: 'church' }, 'visit'],
    [{ tourism: 'museum' }, 'visit'],
    // Somebody eats in the restaurant of a museum.
    [{ amenity: 'restaurant', tourism: 'museum' }, 'restaurant'],
    [{ shop: 'wine' }, undefined],
  ])('Given a place that the map calls %o, When its use is asked, Then it is %s', (tags, expected) => {
    expect(useOnMap(onMap('A place', tags))).toBe(expected);
  });

  it('Given a place that is not on the map, When its use is asked, Then nobody knows it', () => {
    expect(useOnMap(undefined)).toBeUndefined();
  });
});
