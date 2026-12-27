import { StyleSheet } from 'react-native';
import { FRAME_BORDER, FRAME_PADDING } from '@/constants/budget-frame';

export const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    borderRadius: 26,
    borderWidth: FRAME_BORDER,
    flexDirection: 'row',
    padding: FRAME_PADDING,
  },
  stacked: { flexWrap: 'wrap', justifyContent: 'space-between' },
});
