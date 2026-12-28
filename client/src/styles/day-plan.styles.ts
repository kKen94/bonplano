import { StyleSheet } from 'react-native';
import { DOT_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  missing: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 21, paddingLeft: DOT_SIZE + 14, paddingTop: 10 },
  // It joins the drawings, from the middle of the first one down.
  thread: { bottom: 30, left: DOT_SIZE / 2 - 1, position: 'absolute', top: 30, width: 2 },
  way: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 20, paddingLeft: DOT_SIZE + 14, paddingVertical: 4 },
});
