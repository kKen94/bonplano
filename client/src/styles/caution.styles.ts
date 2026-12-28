import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  box: { borderRadius: 18, flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  text: { flex: 1, fontFamily: FONTS.text, fontSize: 16, lineHeight: 23 },
});
