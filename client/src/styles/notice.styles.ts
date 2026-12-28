import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  notice: { borderRadius: 22, gap: 8, padding: 16 },
  text: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 23 },
  title: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 23 },
});
