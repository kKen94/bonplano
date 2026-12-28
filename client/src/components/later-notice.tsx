import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { formatTime } from '@/helpers/clock.helper';
import type { LaterNoticeProps } from '@/models/later-notice-props.model';

/** What to say to who opens their proposals again when it is late for them. The plans never change on their own. */
export function LaterNotice({ since, now }: LaterNoticeProps): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Notice title={t('plans.later')} text={t('plans.laterWhy', { time: formatTime(since) })}>
      <Action
        look="small"
        label={t('plans.laterAction')}
        onPress={() => {
          router.setParams({ since: formatTime(now) });
        }}
      />
    </Notice>
  );
}
