import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Notice } from '@/components/notice';
import { formatTime } from '@/helpers/clock.helper';
import { lookUp } from '@/helpers/look-up.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { eventInASentence } from '@/helpers/plan-words.helper';
import { sayMinutes } from '@/helpers/question-words.helper';
import type { EarlierDinnerProps } from '@/models/found-props.model';

/** An event that they would catch by having dinner earlier. */
export function EarlierDinner({ asked, earlier }: EarlierDinnerProps): ReactElement {
  const { t } = useTranslation();
  const event = lookUp(asked.data.listed, earlier.eventId);

  return (
    <Notice
      title={t('offer.earlier', { sooner: sayMinutes(earlier.sooner, t), event: t(eventInASentence(event)) })}
      text={t('offer.earlierWhy', { time: formatTime(earlier.eventAt), name: event.name })}
    >
      <Action
        look="small"
        label={t('offer.earlierAction', { time: formatTime(earlier.dinnerAt) })}
        href={pageLink('/plans', { ...asked.question, dinnerAt: earlier.dinnerAt })}
      />
    </Notice>
  );
}
