import { LONGEST_NAME } from 'core';
import type { ReactElement } from 'react';
import { TextInput } from 'react-native';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { TextFieldProps } from '@/models/text-field-props.model';
import { styles } from '@/styles/text-field.styles';

/** A line to write a name in: the one of a place, of a street or of a city. */
export function TextField({ label, value, hint = '', focused = false, onType }: TextFieldProps): ReactElement {
  const palette = usePalette();
  const hydrated = useHydrated();

  return (
    <TextInput
      aria-label={label}
      autoCorrect={false}
      autoFocus={focused}
      // Letters typed before the page is alive would go nowhere.
      editable={hydrated}
      maxLength={LONGEST_NAME}
      onChangeText={onType}
      placeholder={hint}
      placeholderTextColor={palette.soft}
      style={[styles.input, { backgroundColor: palette.input, borderColor: palette.line, color: palette.ink }]}
      value={value}
    />
  );
}
