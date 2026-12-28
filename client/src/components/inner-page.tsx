import type { PropsWithChildren, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Icon } from '@/components/icon';
import { LinkBox } from '@/components/link-box';
import { Screen } from '@/components/screen';
import { usePageFocus } from '@/hooks/use-page-focus';
import { usePalette } from '@/hooks/use-palette';
import { useTabTitle } from '@/hooks/use-tab-title';
import type { InnerPageProps } from '@/models/inner-page-props.model';
import { styles } from '@/styles/inner-page.styles';

/** A page that comes after another, with the way back on top. */
export function InnerPage(props: PropsWithChildren<InnerPageProps>): ReactElement {
  const { title, about, back, backLabel, change, children } = props;
  const { t } = useTranslation();
  const palette = usePalette();
  const titleRef = usePageFocus();
  useTabTitle(title);

  return (
    <Screen>
      <View style={[styles.top, { borderBottomColor: palette.line }]}>
        <LinkBox leads="back" href={back} label={backLabel} style={[styles.round, { backgroundColor: palette.card }]}>
          <Icon name="back" colour={palette.ink} size={24} />
        </LinkBox>
        <View style={styles.words}>
          <Text ref={titleRef} role="heading" aria-level={1} style={[styles.title, { color: palette.ink }]}>
            {title}
          </Text>
          <Text style={[styles.about, { color: palette.soft }]}>{about}</Text>
        </View>
        {change === null ? null : (
          <LinkBox leads="back" href={change} style={[styles.pill, { backgroundColor: palette.card }]}>
            <Text style={[styles.change, { color: palette.ink }]}>{t('plans.change')}</Text>
          </LinkBox>
        )}
      </View>
      {children}
    </Screen>
  );
}
