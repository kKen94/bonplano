import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  link: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: TAP_SIZE },
  others: { gap: 4 },
  words: { flexShrink: 1, fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
});
