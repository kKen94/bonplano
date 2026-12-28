import { StyleSheet } from 'react-native';
import { COLUMN_WIDTH } from '@/constants/layout';

export const styles = StyleSheet.create({
  column: { alignSelf: 'center', gap: 20, maxWidth: COLUMN_WIDTH, padding: 20, width: '100%' },
  dock: {
    alignSelf: 'center',
    maxWidth: COLUMN_WIDTH,
    paddingBottom: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
    width: '100%',
  },
  page: { flex: 1 },
});
