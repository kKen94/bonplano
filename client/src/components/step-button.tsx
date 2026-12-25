import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BUTTON_SIZE } from '@/constants/budget-frame';
import { usePalette } from '@/hooks/use-palette';
import { FONTS } from '@/theme/fonts';

interface StepButtonProps {
  /** What the button shows. */
  readonly sign: '−' | '+';
  /** What the button does, for who hears the app instead of seeing it. */
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}

/** A round button that moves an amount by one step. */
export function StepButton({ sign, label, disabled, onPress }: StepButtonProps): ReactElement {
  const palette = usePalette();

  return (
    <Pressable
      role="button"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.well },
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

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: BUTTON_SIZE / 2,
    height: BUTTON_SIZE,
    justifyContent: 'center',
    width: BUTTON_SIZE,
  },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  sign: { fontFamily: FONTS.title, fontSize: 28, lineHeight: 34 },
});
