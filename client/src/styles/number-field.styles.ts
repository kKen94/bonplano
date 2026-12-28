import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  number: { fontFamily: FONTS.title, fontSize: 22, lineHeight: 28, minWidth: 40, textAlign: 'center' },
  stepper: { alignItems: 'center', flexDirection: 'row', gap: 4 },
});
