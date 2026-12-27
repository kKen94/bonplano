import { StyleSheet } from 'react-native';
import { BUTTON_SIZE } from '@/constants/budget-frame';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: BUTTON_SIZE / 2,
    height: BUTTON_SIZE,
    justifyContent: 'center',
    width: BUTTON_SIZE,
  },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  sign: { fontFamily: FONTS.title, fontSize: 28, lineHeight: 34 },
});
