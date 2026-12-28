import { StyleSheet } from 'react-native';
import { besideTheRest } from '@/helpers/beside-the-rest.helper';
import { FONTS } from '@/theme/fonts';

export const styles = StyleSheet.create({
  asleep: { opacity: 0.6 },
  tile: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 2,
    // Three beside each other on every phone, and one under the other when the words are twice as large.
    ...besideTheRest(88),
    gap: 6,
    paddingBottom: 10,
    paddingHorizontal: 2,
    paddingTop: 12,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  word: { fontFamily: FONTS.strong, fontSize: 16, lineHeight: 22, textAlign: 'center' },
});
