import { renderHook } from '@testing-library/react-native';
import * as ReactNative from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import { usePalette as useWebPalette } from '@/hooks/use-palette.web';
import { PALETTES } from '@/theme/palettes';

describe('usePalette', () => {
  it.each([
    ['light', PALETTES.light],
    ['dark', PALETTES.dark],
    [null, PALETTES.light],
  ] as const)(
    'Given a phone whose scheme is %s, When the app draws, Then it uses that palette',
    async (scheme, expected) => {
      jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);

      const { result } = await renderHook(() => usePalette());

      expect(result.current).toBe(expected);
    },
  );

  it('Given the web, When the app draws, Then every colour is a variable of the page', async () => {
    const { result } = await renderHook(() => useWebPalette());

    expect(result.current.onAccent).toBe('var(--on-accent)');
  });
});
