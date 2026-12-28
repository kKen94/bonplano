import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  asleep: { opacity: 0.6 },
  chip: { borderRadius: TAP_SIZE / 2, maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 22 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { borderWidth: 2, justifyContent: 'center', minHeight: TAP_SIZE },
  segment: { borderColor: 'transparent', borderRadius: 12, flexGrow: 1, flexShrink: 1, paddingHorizontal: 6 },
  segmentText: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  segments: { borderRadius: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4 },
});
