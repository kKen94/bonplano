import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

/** What opens something under it when it is touched. */
export const styles = StyleSheet.create({
  asleep: { opacity: 0.6 },
  open: { borderRadius: 18, gap: 16, paddingHorizontal: 12, paddingVertical: 16 },
  pill: {
    alignItems: 'center',
    borderRadius: TAP_SIZE / 2,
    flexDirection: 'row',
    flexShrink: 1,
    gap: 6,
    maxWidth: '100%',
    minHeight: TAP_SIZE,
    paddingLeft: 16,
    paddingRight: 12,
  },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: TAP_SIZE },
  summary: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 21 },
  title: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
  under: { width: '100%' },
  value: { flexShrink: 1, fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22 },
  words: { flex: 1, gap: 2 },
});
