import { type ReactElement, use } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { TextButton } from '@/components/text-button';
import { MemoryContext } from '@/constants/memory-context';
import { nowIn } from '@/helpers/clock.helper';
import { describeReport } from '@/helpers/report-words.helper';
import { useMinute } from '@/hooks/use-minute';
import { usePalette } from '@/hooks/use-palette';
import { useReports } from '@/hooks/use-reports';
import { styles } from '@/styles/gem.styles';

/** What this phone has reported, the last one first. */
export function YourReports(): ReactElement | null {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const { reports } = use(MemoryContext);
  const kept = useReports();
  const minute = useMinute();

  if (kept.length === 0 || minute === null) {
    return null;
  }

  const { date: today } = nowIn(undefined, minute);

  return (
    <View style={styles.reports}>
      <Text role="heading" aria-level={2} style={[styles.heading, { color: palette.ink }]}>
        {t('gem.yours')}
      </Text>
      <View role="list" style={styles.reports}>
        {[...kept].reverse().map(one => (
          <View key={one.report.id} role="listitem" style={styles.report}>
            <Text style={[styles.name, { color: palette.ink }]}>{one.name}</Text>
            <Text style={[styles.about, { color: palette.soft }]}>{describeReport(one, today, t, i18n.language)}</Text>
            {one.report.kind === 'closure' ? (
              <TextButton
                label={t('gem.proposeAgain')}
                about={one.name}
                onPress={() => {
                  reports.forget(one.report.id);
                }}
              />
            ) : null}
          </View>
        ))}
      </View>
      <Text style={[styles.about, { color: palette.soft }]}>{t('gem.secret')}</Text>
    </View>
  );
}
