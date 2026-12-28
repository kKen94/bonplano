import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  box: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: TAP_SIZE },
  words: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
});
