import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  about: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 20 },
  heading: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 24 },
  name: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 21 },
  picked: { borderRadius: 16, borderWidth: 2, paddingHorizontal: 14, paddingTop: 12 },
  report: { gap: 2 },
  reports: { gap: 12 },
  sending: { gap: 12 },
});
