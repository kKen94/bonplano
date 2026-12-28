import { Link } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { PAST_DAY } from '@/constants/date-formats';
import { LICENCES } from '@/constants/licences';
import { formatDay } from '@/helpers/calendar.helper';
import { usePalette } from '@/hooks/use-palette';
import type { CreditProps } from '@/models/credit-props.model';
import { styles } from '@/styles/sources.styles';

/** Who publishes something that the app uses, of which day and under which licence. */
export function Credit({ title, attribution }: CreditProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const link = [styles.link, { color: palette.link }];
  const { by, date, licence, url } = attribution;
  const licenceUrl = LICENCES[licence];

  return (
    <Text style={[styles.text, { color: palette.soft }]}>
      {title}:{' '}
      <Link href={url as `https://${string}`} target="_blank" rel="noopener" style={link}>
        {by}
      </Link>
      , {formatDay(date, i18n.language, PAST_DAY)},{' '}
      {licenceUrl === undefined ? (
        licence
      ) : (
        <Link href={licenceUrl as `https://${string}`} target="_blank" rel="noopener" style={link}>
          {t('sources.licence', { licence })}
        </Link>
      )}
    </Text>
  );
}
