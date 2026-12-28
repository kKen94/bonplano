import { StyleSheet } from 'react-native';
import { TAP_SIZE } from '@/constants/layout';

export const styles = StyleSheet.create({
  button: { alignItems: 'center', height: TAP_SIZE, justifyContent: 'center', width: TAP_SIZE },
  disabled: { opacity: 0.35 },
});
