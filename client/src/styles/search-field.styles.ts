import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  about: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 20 },
  found: { borderRadius: 16, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 4 },
  name: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 21 },
  next: { borderTopWidth: 1 },
  option: { justifyContent: 'center', minHeight: TAP_SIZE, paddingVertical: 10 },
  search: { gap: 8, width: '100%' },
  words: { paddingVertical: 10 },
});
