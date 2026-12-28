import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  about: besideTheRest(),
  dot: { alignItems: 'center', borderRadius: 17, height: 34, justifyContent: 'center', width: 34 },
  list: { gap: 8 },
  more: { marginLeft: 'auto' },
  name: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 21 },
  option: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    minHeight: TAP_SIZE,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  words: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 20 },
});
