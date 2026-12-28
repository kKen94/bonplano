import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  searching: { alignItems: 'center', gap: 16, paddingVertical: 24 },
  sweet: { height: 220, width: 220 },
  text: { fontFamily: FONTS.text, fontSize: 17, lineHeight: 24, maxWidth: 280, textAlign: 'center' },
});
