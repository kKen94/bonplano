import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';
import { usePalette } from '@/hooks/use-palette';

import type { StepButtonProps } from '@/models/step-button-props.model';
import { styles } from '@/styles/step-button.styles';

/** A round button that moves an amount by one step. */
export function StepButton({ sign, label, small = false, disabled, onPress }: StepButtonProps): ReactElement {
  const palette = usePalette();

  return (
    <Pressable
      role="button"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small ? styles.small : styles.large,
        { backgroundColor: small ? palette.card : palette.well },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {/* The sign keeps its size: it is a drawing, and its button does not grow with the text. */}
      <Text maxFontSizeMultiplier={1} style={[styles.sign, { color: palette.ink }]}>
        {sign}
      </Text>
    </Pressable>
  );
}
