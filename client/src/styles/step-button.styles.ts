import { StyleSheet } from 'react-native';
import { BUTTON_SIZE } from '@/constants/budget-frame';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  large: { borderRadius: BUTTON_SIZE / 2, height: BUTTON_SIZE, width: BUTTON_SIZE },
  pressed: { opacity: 0.7 },
  sign: { fontFamily: FONTS.title, fontSize: 28, lineHeight: 34 },
  small: { borderRadius: TAP_SIZE / 2, height: TAP_SIZE, width: TAP_SIZE },
});
