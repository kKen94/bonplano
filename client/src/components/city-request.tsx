import { type ReactElement, use } from 'react';
import { useTranslation } from 'react-i18next';
import { Action } from '@/components/action';
import { Arrival } from '@/components/arrival';
import { Notice } from '@/components/notice';
import { TextButton } from '@/components/text-button';
import { MemoryContext } from '@/constants/memory-context';
import { nowIn } from '@/helpers/clock.helper';
import { findKept } from '@/helpers/kept-reports.helper';
import { useReports } from '@/hooks/use-reports';
import type { CityRequestProps } from '@/models/city-search-props.model';

/** What the app says of a city where it has nothing to propose yet: whoever would like it says so. */
export function CityRequest({ city: { id, name }, onBack }: CityRequestProps): ReactElement {
  const { t } = useTranslation();
  const { reports } = use(MemoryContext);
  const report = { kind: 'city', city: id } as const;
  const isAsked = findKept(useReports(), report) !== undefined;
  const text = t(isAsked ? 'city.asked' : 'city.notReady');

  return (
    <Arrival label={`${name}. ${text}`}>
      <Notice title={name} text={text}>
        {isAsked ? null : (
          <Action
            look="small"
            label={t('city.ask')}
            onPress={() => {
              reports.add(report, name, nowIn(undefined, Date.now()).date);
            }}
          />
        )}
        <TextButton label={t('city.another')} onPress={onBack} />
      </Notice>
    </Arrival>
  );
}
