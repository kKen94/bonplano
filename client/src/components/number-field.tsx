import { type ReactElement, useState } from 'react';
import { Text, View } from 'react-native';
import { Announcement } from '@/components/announcement';
import { Field } from '@/components/field';
import { StepButton } from '@/components/step-button';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { NumberFieldProps } from '@/models/number-field-props.model';
import { styles } from '@/styles/number-field.styles';

/** A small number, with a button on each side that moves it by one. */
export function NumberField(props: NumberFieldProps): ReactElement {
  const { title, value, least, most, less, more, onChange } = props;
  const palette = usePalette();
  const hydrated = useHydrated();
  const [moved, setMoved] = useState(false);
  const moveTo = (next: number): void => {
    setMoved(true);
    onChange(next);
  };

  return (
    <Field inline title={title}>
      <View style={styles.stepper}>
        <StepButton
          small
          sign="−"
          label={less}
          disabled={!hydrated || value <= least}
          onPress={() => {
            moveTo(value - 1);
          }}
        />
        <Text style={[styles.number, { color: palette.ink }]}>{value}</Text>
        <StepButton
          small
          sign="+"
          label={more}
          disabled={!hydrated || value >= most}
          onPress={() => {
            moveTo(value + 1);
          }}
        />
        <Announcement text={moved ? String(value) : ''} />
      </View>
    </Field>
  );
}
