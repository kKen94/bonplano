import type { ReactElement } from 'react';
import { View } from 'react-native';
import { Choice } from '@/components/choice';
import { usePalette } from '@/hooks/use-palette';
import type { ChoicesProps } from '@/models/choices-props.model';
import { styles } from '@/styles/choices.styles';

/** What can be picked, side by side. Whether one or many can be picked is up to who receives the choice. */
export function Choices<Value extends string>(props: ChoicesProps<Value>): ReactElement {
  const { label, look, sunk = false, options, chosen, onChoose } = props;
  const palette = usePalette();

  return (
    <View
      role="group"
      aria-label={label}
      style={look === 'chips' ? styles.chips : [styles.segments, { backgroundColor: palette.card }]}
    >
      {options.map(option => (
        <Choice
          key={option.value}
          label={option.label}
          look={look}
          sunk={sunk}
          chosen={chosen.includes(option.value)}
          onPress={() => {
            onChoose(option.value);
          }}
        />
      ))}
    </View>
  );
}
