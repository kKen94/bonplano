import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  box: { alignItems: 'center', borderWidth: 2, flexDirection: 'row', gap: 8, justifyContent: 'center' },
  large: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 24 },
  main: { borderRadius: 18, minHeight: 54, paddingHorizontal: 16, paddingVertical: 8 },
  // Two of them fit on the line of a stop, on most phones.
  narrow: { gap: 6, paddingHorizontal: 6 },
  second: { borderRadius: 18, minHeight: 54, paddingHorizontal: 16, paddingVertical: 8 },
  small: {
    alignSelf: 'flex-start',
    borderRadius: TAP_SIZE / 2,
    minHeight: TAP_SIZE,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  words: { flexShrink: 1, fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22, textAlign: 'center' },
});
