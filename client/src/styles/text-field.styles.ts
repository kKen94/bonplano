import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  // Under 16 points, a phone zooms the page in when somebody starts typing.
  input: {
    borderRadius: 16,
    borderWidth: 2,
    fontFamily: FONTS.text,
    fontSize: 17,
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
