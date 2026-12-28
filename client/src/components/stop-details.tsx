import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Action } from '@/components/action';
import { Bill } from '@/components/bill';
import { FactList } from '@/components/fact-list';
import { OutLinks } from '@/components/out-links';
import { SwapsOf } from '@/components/swaps-of';
import { usePalette } from '@/hooks/use-palette';
import type { StopDetailsProps } from '@/models/stop-details-props.model';
import { styles } from '@/styles/stop-details.styles';

/** Why a place is in a plan: what to know, what it costs, who recommends it, and what could be there instead. */
export function StopDetails({ use, date, id, name, about, costs }: StopDetailsProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const [changing, setChanging] = useState(false);
  const { facts, links, reasons, sources } = about;
  const { language } = use.data.files.city;
  // Under the title of the day, when there is one.
  const level = use.question.length === 'trip' ? 3 : 2;

  return (
    <View style={styles.details}>
      <FactList facts={facts} spoken={language} />
      {costs.length > 1 ? <Bill costs={costs} sunk={date === null} /> : null}
      {reasons.length > 0 ? (
        <View style={styles.why}>
          <Text role="heading" aria-level={level} style={[styles.heading, { color: palette.ink }]}>
            {t('stop.why')}
          </Text>
          <FactList facts={reasons} spoken={language} />
        </View>
      ) : null}
      {sources.length > 0 ? (
        <View>
          <Text style={[styles.soft, { color: palette.soft }]}>{t('stop.sources')}</Text>
          <OutLinks small links={sources} />
        </View>
      ) : null}
      <OutLinks links={links} />
      {use.swap === null ? null : (
        <Action
          look="second"
          label={t('stop.change')}
          open={changing}
          onPress={() => {
            setChanging(!changing);
          }}
        />
      )}
      {changing && use.swap !== null ? <SwapsOf use={use} swap={use.swap} date={date} id={id} name={name} /> : null}
    </View>
  );
}
