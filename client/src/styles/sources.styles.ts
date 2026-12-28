import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  link: { fontFamily: FONTS.text, fontSize: 14, textDecorationLine: 'underline' },
  sources: { gap: 6 },
  // Room for a finger between a link and the one on the line below.
  text: { fontFamily: FONTS.text, fontSize: 14, lineHeight: 24 },
});
