import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  actions: { gap: 12, paddingTop: 8 },
  empty: { gap: 10, paddingVertical: 28 },
  text: { fontFamily: FONTS.text, fontSize: 17, lineHeight: 24, textAlign: 'center' },
  title: { fontFamily: FONTS.title, fontSize: 28, lineHeight: 33, textAlign: 'center' },
});
