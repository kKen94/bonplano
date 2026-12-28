import type { PropsWithChildren, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Action } from '@/components/action';
import { Announcement } from '@/components/announcement';
import { FoundList } from '@/components/found-list';
import { Notice } from '@/components/notice';
import { TextField } from '@/components/text-field';
import { usePalette } from '@/hooks/use-palette';
import type { SearchFieldProps } from '@/models/search-field-props.model';
import { styles } from '@/styles/search-field.styles';

/** A line to look for something by its name, with what has that name under it. */
export function SearchField(props: PropsWithChildren<SearchFieldProps>): ReactElement {
  const { label, typed, found, wait, nothing, onType, onPick, children } = props;
  const { t } = useTranslation();
  const palette = usePalette();
  const isAsked = typed.trim() !== '';

  return (
    <View style={styles.search}>
      {/* When there is already something in it, somebody has just come back to it. */}
      <TextField label={label} value={typed} hint={t('search.first')} focused={isAsked} onType={onType} />
      <Announcement
        text={isAsked && found.status === 'ready' ? t('search.found', { count: found.value.length }) : ''}
      />
      {isAsked && found.status === 'loading' ? (
        <Text style={[styles.about, { color: palette.soft }]}>{wait}</Text>
      ) : null}
      {isAsked && found.status === 'ready' ? (
        <FoundList label={label} found={found.value} nothing={nothing} onPick={onPick}>
          {children}
        </FoundList>
      ) : null}
      {found.status === 'failed' ? (
        <Notice title={t('loading.failed')} text={t('loading.failedWhy')}>
          <Action look="small" label={t('loading.retry')} onPress={found.retry} />
        </Notice>
      ) : null}
    </View>
  );
}
