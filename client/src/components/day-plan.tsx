import { Fragment, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { PlaceRow } from '@/components/place-row';
import { StopDetails } from '@/components/stop-details';
import { dayRows, wayBackOf } from '@/helpers/day-rows.helper';
import { factsOfStop } from '@/helpers/stop-facts.helper';
import { usePalette } from '@/hooks/use-palette';
import type { DayPlanProps } from '@/models/day-plan-props.model';
import { styles } from '@/styles/day-plan.styles';

/** A day, stop by stop, with how to get from one to the next. */
export function DayPlan({ use, day, amounts }: DayPlanProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const { data, opened, plan, question } = use;
  const back = wayBackOf(day, t);
  const words = [styles.way, { color: palette.soft }];

  return (
    <View>
      <View aria-hidden style={[styles.thread, { backgroundColor: palette.line }]} />
      {dayRows(plan, day, amounts, data, t).map(({ place, costs, way, ...line }) => (
        <Fragment key={place.id}>
          {way === null ? null : <Text style={words}>{way}</Text>}
          <PlaceRow
            {...line}
            open={opened.isOpen(place.id)}
            arrived={opened.arrived === place.id}
            onToggle={() => {
              opened.toggle(place.id);
            }}
          >
            <StopDetails
              use={use}
              date={day.date}
              id={place.id}
              name={line.name}
              about={factsOfStop(place, data, t, i18n.language)}
              costs={costs}
            />
          </PlaceRow>
        </Fragment>
      ))}
      {back === null || day.stops.length === 0 ? null : <Text style={words}>{back}</Text>}
      {day.missing.length === 0 ? null : (
        <Text style={[styles.missing, { color: palette.soft }]}>
          {question.length === 'evening'
            ? t('plan.restFree')
            : t('plan.missing', { parts: day.missing.map(part => t(`part.${part}`).toLowerCase()).join(', ') })}
        </Text>
      )}
    </View>
  );
}
