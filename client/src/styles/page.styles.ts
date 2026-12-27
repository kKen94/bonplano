import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  brand: { fontFamily: FONTS.title, fontSize: 20 },
  // As wide as a phone on its side: a longer line is harder to read.
  column: { alignSelf: 'center', gap: 16, maxWidth: 520, padding: 20, width: '100%' },
  page: { flex: 1 },
  title: { fontFamily: FONTS.title, fontSize: 32, lineHeight: 38, marginTop: 24 },
});
