import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { DeadEnd } from '@/components/dead-end';
import { Searching } from '@/components/searching';
import type { AskingNoteProps } from '@/models/asking-note-props.model';

/** What a page shows while it does not have the city it is about: it is coming, it did not come, or there is none. */
export function AskingNote({ asking }: AskingNoteProps): ReactElement {
  const { t } = useTranslation();

  switch (asking.status) {
    case 'loading':
      return <Searching text={t('loading.city')} />;
    case 'failed':
      return (
        <DeadEnd title={t('loading.failed')} text={t('loading.failedWhy')}>
          <Action look="main" label={t('loading.retry')} onPress={asking.retry} />
        </DeadEnd>
      );
    case 'unknown':
      return (
        <DeadEnd title={t('plans.unknown')} text={t('plans.unknownWhy')}>
          <Action look="main" label={t('plans.noneChange')} href="/" leads="back" />
        </DeadEnd>
      );
  }
}
