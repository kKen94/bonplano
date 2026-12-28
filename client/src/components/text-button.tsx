import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import type { TextButtonProps } from '@/models/text-button-props.model';
import { styles } from '@/styles/text-button.styles';

/** Something less important to do, written as a link. */
export function TextButton({ label, about, onPress }: TextButtonProps): ReactElement {
  const palette = usePalette();

  return (
    <Pressable
      role="button"
      aria-label={about === undefined ? label : `${label}: ${about}`}
      onPress={onPress}
      style={styles.box}
    >
      <Text style={[styles.words, { color: palette.link }]}>{label}</Text>
    </Pressable>
  );
}
