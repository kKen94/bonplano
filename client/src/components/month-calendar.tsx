import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { CalendarDay } from '@/components/calendar-day';
import { IconButton } from '@/components/icon-button';
import { ANY_MONDAY, LONG_DAY, MONTH, WEEKDAY } from '@/constants/date-formats';
import { addMonths, daysFrom, formatDay, monthOf, weeksOf } from '@/helpers/calendar.helper';
import { capital } from '@/helpers/capital.helper';
import { usePalette } from '@/hooks/use-palette';
import type { MonthCalendarProps } from '@/models/month-calendar-props.model';
import { styles } from '@/styles/month-calendar.styles';

/** A month at a time, to pick a day from. */
export function MonthCalendar({ chosen, first, last, onChoose }: MonthCalendarProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const [month, setMonth] = useState(() => monthOf(chosen));

  return (
    <View style={[styles.calendar, { backgroundColor: palette.card }]}>
      <View style={styles.top}>
        <IconButton
          icon="back"
          label={t('calendar.previous')}
          disabled={month <= monthOf(first)}
          onPress={() => {
            setMonth(addMonths(month, -1));
          }}
        />
        <Text aria-live="polite" style={[styles.month, { color: palette.ink }]}>
          {capital(formatDay(`${month}-01`, i18n.language, MONTH))}
        </Text>
        <IconButton
          icon="next"
          label={t('calendar.next')}
          disabled={month >= monthOf(last)}
          onPress={() => {
            setMonth(addMonths(month, 1));
          }}
        />
      </View>
      {/* Every day says its own weekday: who hears the app does not need the line of their names. */}
      <View aria-hidden style={styles.week}>
        {daysFrom(ANY_MONDAY, 7).map(day => (
          <Text key={day} maxFontSizeMultiplier={1.2} style={[styles.weekday, { color: palette.soft }]}>
            {formatDay(day, i18n.language, WEEKDAY)}
          </Text>
        ))}
      </View>
      {weeksOf(month).map(week => (
        <View key={week.findLast(day => day !== null)} style={styles.week}>
          {week.map((day, index) =>
            day === null ? (
              // eslint-disable-next-line @eslint-react/no-array-index-key -- An empty place is only its position.
              <View key={index} style={styles.empty} />
            ) : (
              <CalendarDay
                key={day}
                day={day}
                label={formatDay(day, i18n.language, LONG_DAY)}
                chosen={day === chosen}
                disabled={day < first || day > last}
                onChoose={onChoose}
              />
            ),
          )}
        </View>
      ))}
    </View>
  );
}
