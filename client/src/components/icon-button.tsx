import type { ReactElement } from 'react';
import { Pressable } from 'react-native';
import { Icon } from '@/components/icon';
import { usePalette } from '@/hooks/use-palette';
import type { IconButtonProps } from '@/models/icon-button-props.model';
import { styles } from '@/styles/icon-button.styles';

/** A round button with a drawing in it. */
export function IconButton({ icon, label, disabled, onPress }: IconButtonProps): ReactElement {
  const palette = usePalette();

  return (
    <Pressable
      role="button"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Icon name={icon} colour={palette.ink} size={24} />
    </Pressable>
  );
}
