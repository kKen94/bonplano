import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  above: { alignItems: 'baseline', columnGap: 8, flexDirection: 'row', flexWrap: 'wrap' },
  answer: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
  beside: { flexShrink: 1 },
  block: { gap: 10 },
  hint: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 21 },
  line: {
    alignContent: 'center',
    alignItems: 'center',
    columnGap: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    minHeight: TAP_SIZE,
    rowGap: 8,
  },
  title: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 24 },
  under: { gap: 12, width: '100%' },
});
