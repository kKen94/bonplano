import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';
import { chosenState } from '@/helpers/chosen-state.helper';
import { usePalette } from '@/hooks/use-palette';
import type { CalendarDayProps } from '@/models/calendar-day-props.model';
import { styles } from '@/styles/month-calendar.styles';

/** One day of a calendar. */
export function CalendarDay({ day, label, chosen, disabled, onChoose }: CalendarDayProps): ReactElement {
  const palette = usePalette();

  return (
    <Pressable
      role="button"
      aria-label={label}
      {...chosenState(chosen)}
      disabled={disabled}
      onPress={() => {
        onChoose(day);
      }}
      style={[styles.day, chosen && { backgroundColor: palette.chosen, borderColor: palette.ring }]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.number, { color: chosen ? palette.onChosen : palette.ink }, disabled && styles.disabled]}
      >
        {Number(day.slice(8))}
      </Text>
    </Pressable>
  );
}
