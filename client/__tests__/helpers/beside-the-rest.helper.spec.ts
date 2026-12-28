import { PixelRatio } from 'react-native';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';

describe('besideTheRest', () => {
  it.each([
    [1, 110, 88],
    [2, 220, 176],
  ])('Given a phone that writes %i times as large, When words need room, Then it is as much', (scale, usual, less) => {
    jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(scale);

    expect(besideTheRest()).toEqual({ flexBasis: usual, flexGrow: 1, flexShrink: 1 });
    expect(besideTheRest(88).flexBasis).toBe(less);
  });
});
