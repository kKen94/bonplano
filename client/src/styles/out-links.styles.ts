import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

// With 11 above and 11 below, a link on one line is as high as a finger needs, and one on two lines has them close.
export const styles = StyleSheet.create({
  item: { maxWidth: '100%' },
  link: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22, minWidth: TAP_SIZE, paddingVertical: 11 },
  links: { columnGap: 20, flexDirection: 'row', flexWrap: 'wrap' },
  source: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 22, minWidth: TAP_SIZE, paddingVertical: 11 },
  sources: { flexDirection: 'column' },
});
