import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { pageLink } from '@/helpers/page-links.helper';
import type { GemInvitationProps } from '@/models/gem-invitation-props.model';

/** Asks who lives in a city for the places that only they know. */
export function GemInvitation({ draft }: GemInvitationProps): ReactElement {
  const { t } = useTranslation();

  return (
    <Notice title={t('gem.invite')} text={t('gem.inviteWhy')}>
      <Action look="small" label={t('gem.page')} href={pageLink('/report', draft)} />
    </Notice>
  );
}
