import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  amount: { fontFamily: FONTS.strong, fontSize: 16 },
  bar: { borderRadius: 5, flexDirection: 'row', gap: 2, height: 10, overflow: 'hidden' },
  dot: { borderRadius: 5, height: 10, width: 10 },
  entry: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  legend: { columnGap: 16, flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 },
  part: { flexBasis: 0, minWidth: 4 },
  word: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 22 },
});
