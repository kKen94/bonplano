import { StyleSheet } from 'react-native';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  date: { ...besideTheRest(), fontFamily: FONTS.title, fontSize: 22, lineHeight: 28 },
  day: { gap: 14 },
  title: { alignItems: 'baseline', columnGap: 12, flexDirection: 'row', flexWrap: 'wrap' },
  total: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 28 },
});
