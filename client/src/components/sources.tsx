import { daysBetween } from 'core';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Credit } from '@/components/credit';
import { OLD_AFTER_DAYS } from '@/constants/licences';
import { nowIn } from '@/helpers/clock.helper';
import { useMinute } from '@/hooks/use-minute';
import { usePalette } from '@/hooks/use-palette';
import type { SourcesProps } from '@/models/sources-props.model';
import { styles } from '@/styles/sources.styles';

/** Who publishes what the app knows, under which licence and of which day: at the bottom of every page that uses it. */
export function Sources({ attributions, files }: SourcesProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const minute = useMinute();
  // The events are the ones that change from one day to the next: the beds have a table every three months.
  const { date } = attributions.events ?? attributions.places;
  const age = minute === null ? 0 : daysBetween(date, nowIn(files.city.timeZone, minute).date);

  return (
    <View style={styles.sources}>
      {age < OLD_AFTER_DAYS ? null : (
        <Text style={[styles.text, { color: palette.ink }]}>{t('sources.old', { count: age })}</Text>
      )}
      <Text style={[styles.text, { color: palette.soft }]}>{t('sources.made')}</Text>
      {(['places', 'stays', 'events'] as const).map(what => {
        const title = t(`sources.${what}`);
        const attribution = attributions[what];

        return attribution === null ? (
          <Text key={what} style={[styles.text, { color: palette.soft }]}>
            {t('sources.none', { what: title })}
          </Text>
        ) : (
          <Credit key={what} title={title} attribution={attribution} />
        );
      })}
    </View>
  );
}
