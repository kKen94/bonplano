import { StyleSheet } from 'react-native';
import { DOT_SIZE } from '@/constants/layout';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  dot: {
    alignItems: 'center',
    borderRadius: DOT_SIZE / 2,
    height: DOT_SIZE,
    justifyContent: 'center',
    width: DOT_SIZE,
  },
  beside: besideTheRest(170),
  money: { alignItems: 'flex-end', gap: 2, marginLeft: 'auto' },
  name: { fontFamily: FONTS.title, fontSize: 18, lineHeight: 23 },
  // What opens leaves its place to the line that joins the stops, as long as there is room for both.
  margin: { width: DOT_SIZE },
  onCard: { paddingBottom: 14, paddingTop: 4 },
  row: { columnGap: 14, flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 6 },
  soft: { fontFamily: FONTS.text, fontSize: 15, lineHeight: 20 },
  under: { columnGap: 14, flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 14, paddingTop: 4 },
  words: besideTheRest(),
});
