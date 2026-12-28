import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  money: { gap: 10 },
  note: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 21 },
  total: { fontFamily: FONTS.number, fontSize: 40, lineHeight: 46 },
  words: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 46 },
});
