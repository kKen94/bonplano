import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { LinkBox } from '@/components/link-box';
import { pageLink } from '@/helpers/page-links.helper';
import { titleOf } from '@/helpers/plan-words.helper';
import { usePalette } from '@/hooks/use-palette';
import type { OtherProposalsProps } from '@/models/other-proposals-props.model';
import { styles } from '@/styles/other-proposals.styles';

/** The proposals before and after the one on the page. */
export function OtherProposals({ asked, plans, number }: OtherProposalsProps): ReactElement {
  const { t } = useTranslation();
  const palette = usePalette();
  const words = [styles.words, { color: palette.link }];

  return (
    <View role="navigation" aria-label={t('plan.others')} style={styles.others}>
      {(['previous', 'next'] as const).map(which => {
        const other = which === 'next' ? number + 1 : number - 1;
        const plan = plans[other - 1];

        return plan === undefined ? null : (
          // In the place of this one: the way back leads to the proposals, however many of them somebody has looked at.
          <LinkBox
            key={which}
            leads="instead"
            href={pageLink('/plan', asked.question, { n: String(other) })}
            style={styles.link}
          >
            {which === 'previous' ? <Icon name="back" colour={palette.link} size={20} /> : null}
            <Text style={words}>{t(`plan.${which}`, { title: titleOf(plan, asked.data, t) })}</Text>
            {which === 'next' ? <Icon name="next" colour={palette.link} size={20} /> : null}
          </LinkBox>
        );
      })}
    </View>
  );
}
