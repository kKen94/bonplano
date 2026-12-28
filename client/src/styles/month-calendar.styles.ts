import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  calendar: { borderRadius: 20, gap: 2, paddingHorizontal: 4, paddingVertical: 8, width: '100%' },
  day: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: TAP_SIZE / 2,
    borderWidth: 2,
    flexBasis: 0,
    flexGrow: 1,
    height: TAP_SIZE,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
  empty: { flexBasis: 0, flexGrow: 1 },
  month: { flex: 1, fontFamily: FONTS.title, fontSize: 18, lineHeight: 24, textAlign: 'center' },
  number: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
  top: { alignItems: 'center', flexDirection: 'row' },
  week: { flexDirection: 'row' },
  weekday: { flexBasis: 0, flexGrow: 1, fontFamily: FONTS.text, fontSize: 14, lineHeight: 24, textAlign: 'center' },
});
