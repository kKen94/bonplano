import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  // 44 points high: a finger does not miss it.
  back: { fontFamily: FONTS.text, fontSize: 17, lineHeight: 44, textDecorationLine: 'underline' },
});
