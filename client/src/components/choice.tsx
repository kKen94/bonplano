import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';
import { chosenState } from '@/helpers/chosen-state.helper';
import { useHydrated } from '@/hooks/use-hydrated';
import { usePalette } from '@/hooks/use-palette';
import type { ChoiceProps } from '@/models/choices-props.model';
import { styles } from '@/styles/choices.styles';

/** Something to pick: touched once it is picked, twice it is not any more. */
export function Choice({ label, look, sunk, chosen, onPress }: ChoiceProps): ReactElement {
  const palette = usePalette();
  const hydrated = useHydrated();
  const isChip = look === 'chips';
  const behind = sunk ? palette.well : palette.card;

  return (
    <Pressable
      role="button"
      {...chosenState(chosen)}
      disabled={!hydrated}
      onPress={onPress}
      style={[
        styles.choice,
        isChip ? styles.chip : styles.segment,
        isChip && { backgroundColor: behind, borderColor: behind },
        chosen && { backgroundColor: palette.chosen, borderColor: palette.ring },
        !hydrated && styles.asleep,
      ]}
    >
      <Text
        style={[
          isChip ? styles.chipText : styles.segmentText,
          { color: chosen ? palette.onChosen : isChip ? palette.ink : palette.soft },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
