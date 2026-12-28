import { StyleSheet } from 'react-native';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  // Side by side when there is room for both, and one under the other when there is not.
  action: { flexGrow: 1, flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  amount: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 23 },
  bill: { borderRadius: 18, gap: 6, paddingHorizontal: 16, paddingVertical: 14 },
  cost: { columnGap: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  details: { gap: 12 },
  fact: { flexShrink: 1, fontFamily: FONTS.text, fontSize: 16, lineHeight: 23 },
  facts: { gap: 8 },
  heading: { fontFamily: FONTS.title, fontSize: 16, lineHeight: 22 },
  soft: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 20 },
  why: { gap: 6 },
});
