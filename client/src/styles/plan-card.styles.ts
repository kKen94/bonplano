import { StyleSheet } from 'react-native';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  card: { borderRadius: 22, gap: 8, padding: 16 },
  centred: { textAlign: 'center' },
  line: { flexDirection: 'row', gap: 8 },
  name: besideTheRest(),
  tag: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 3 },
  tagText: { fontFamily: FONTS.strong, fontSize: 14, lineHeight: 20 },
  title: { fontFamily: FONTS.title, fontSize: 21, lineHeight: 26 },
  top: { alignItems: 'baseline', columnGap: 12, flexDirection: 'row', flexWrap: 'wrap' },
  waiting: { borderWidth: 2, paddingVertical: 22 },
  what: { flex: 1, fontFamily: FONTS.text, fontSize: 16, lineHeight: 22 },
  when: { fontFamily: FONTS.text, fontSize: 16, lineHeight: 22, minWidth: 52 },
});
