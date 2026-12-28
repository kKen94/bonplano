import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { PlaceRow } from '@/components/place-row';
import { StopDetails } from '@/components/stop-details';
import { lookUp } from '@/helpers/look-up.helper';
import { nameOf } from '@/helpers/plan-words.helper';
import { factsOfStay, ratingOf } from '@/helpers/stop-facts.helper';
import { usePalette } from '@/hooks/use-palette';
import type { StayRowProps } from '@/models/stay-row-props.model';
import { styles } from '@/styles/stay-row.styles';

/** Where to sleep: it is of the whole plan, and not one of the stops of a day. */
export function StayRow({ use, stay, amount }: StayRowProps): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const { data, opened, plan } = use;
  const listed = lookUp(data.stays, stay.id);
  const name = nameOf(stay, data, t);

  return (
    <View style={[styles.stay, { backgroundColor: palette.card }]}>
      <PlaceRow
        onCard
        section="sleep"
        icon="bed"
        when={t('plan.nights', { count: Math.max(1, plan.days.length - 1) })}
        name={name}
        what={ratingOf(listed, t, i18n.language)}
        amount={amount}
        estimated={stay.priceEstimated}
        open={opened.isOpen(stay.id)}
        arrived={opened.arrived === stay.id}
        onToggle={() => {
          opened.toggle(stay.id);
        }}
      >
        <StopDetails
          use={use}
          date={null}
          id={stay.id}
          name={name}
          about={factsOfStay(listed, t)}
          costs={plan.stayCosts}
        />
      </PlaceRow>
    </View>
  );
}
