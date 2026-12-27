import { StyleSheet } from 'react-native';
import { SIGN_SIZE } from '@/constants/budget-frame';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  alone: { flexBasis: '100%' },
  amount: { alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center' },
  currency: { fontFamily: FONTS.number, fontSize: SIGN_SIZE },
  digits: { fontFamily: FONTS.number, height: 72, padding: 0, textAlign: 'center' },
});
