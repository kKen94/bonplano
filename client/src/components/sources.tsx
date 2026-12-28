import { Link } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { PAST_DAY } from '@/constants/date-formats';
import { LICENCES, OLD_AFTER_DAYS } from '@/constants/licences';
import { daysBetween, formatDay } from '@/helpers/calendar.helper';
import { nowIn } from '@/helpers/clock.helper';
import { useMinute } from '@/hooks/use-minute';
import { usePalette } from '@/hooks/use-palette';
import type { SourcesProps } from '@/models/sources-props.model';
import { styles } from '@/styles/sources.styles';

/** Who publishes what the app knows, under which licence and of which day: at the bottom of every page that uses it. */
export function Sources({ attributions, files }: SourcesProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const minute = useMinute();
  const text = [styles.text, { color: palette.soft }];
  const link = [styles.link, { color: palette.link }];
  // The events are the ones that change from one day to the next: the beds have a table every three months.
  const { date } = attributions.events;
  const age = minute === null ? 0 : daysBetween(date, nowIn(files.city.timeZone, minute).date);

  return (
    <View style={styles.sources}>
      {age < OLD_AFTER_DAYS ? null : (
        <Text style={[styles.text, { color: palette.ink }]}>{t('sources.old', { count: age })}</Text>
      )}
      <Text style={text}>{t('sources.made')}</Text>
      {(['places', 'stays', 'events'] as const).map(what => {
        const { by, date: day, licence, url } = attributions[what];
        const licenceUrl = LICENCES[licence];

        return (
          <Text key={what} style={text}>
            {t(`sources.${what}`)}:{' '}
            <Link href={url as `https://${string}`} target="_blank" rel="noopener" style={link}>
              {by}
            </Link>
            , {formatDay(day, i18n.language, PAST_DAY)},{' '}
            {licenceUrl === undefined ? (
              licence
            ) : (
              <Link href={licenceUrl as `https://${string}`} target="_blank" rel="noopener" style={link}>
                {t('sources.licence', { licence })}
              </Link>
            )}
          </Text>
        );
      })}
    </View>
  );
}
