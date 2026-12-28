import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  about: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 22 },
  change: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
  pill: { borderRadius: TAP_SIZE / 2, justifyContent: 'center', minHeight: TAP_SIZE, paddingHorizontal: 16 },
  round: {
    alignItems: 'center',
    borderRadius: TAP_SIZE / 2,
    height: TAP_SIZE,
    justifyContent: 'center',
    width: TAP_SIZE,
  },
  title: { fontFamily: FONTS.number, fontSize: 24, lineHeight: 28 },
  top: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 16,
  },
  words: besideTheRest(),
});
