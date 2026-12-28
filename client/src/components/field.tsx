import type { PropsWithChildren, ReactElement } from 'react';
import { Text, View } from 'react-native';
import { usePalette } from '@/hooks/use-palette';
import type { FieldProps } from '@/models/field-props.model';
import { styles } from '@/styles/field.styles';

/** One of the things the form asks, under its title. */
export function Field({ title, hint, inline = false, children }: PropsWithChildren<FieldProps>): ReactElement {
  const palette = usePalette();

  return (
    <View style={inline ? styles.line : styles.block}>
      <View style={inline ? styles.beside : styles.above}>
        <Text role="heading" aria-level={2} style={[styles.title, { color: palette.ink }]}>
          {title}
        </Text>
        {hint === undefined ? null : <Text style={[styles.hint, { color: palette.soft }]}>{hint}</Text>}
      </View>
      {children}
    </View>
  );
}
