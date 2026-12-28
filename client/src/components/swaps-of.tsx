import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SwapList } from '@/components/swap-list';
import { closedHere } from '@/helpers/kept-reports.helper';
import { swapOptions } from '@/helpers/swap-options.helper';
import { swapsFor } from '@/helpers/swaps.helper';
import { useReports } from '@/hooks/use-reports';
import type { SwapsOfProps } from '@/models/swaps-of-props.model';

/** What could take the place of a stop. It is worked out only here, when somebody asks for it. */
export function SwapsOf({ use, swap, date, id, name }: SwapsOfProps): ReactElement {
  const { t, i18n } = useTranslation();
  const { data, opened, plan, question } = use;
  const closed = closedHere(useReports(), question.city);
  const others = swapsFor(question, data, plan, { date, from: id });

  return (
    <SwapList
      name={name}
      sunk={date === null}
      options={swapOptions(plan, others, date, data, t, i18n.language).filter(other => !closed.includes(other.id))}
      onPick={to => {
        opened.replace(id, to);
        swap({ date, from: id, to });
      }}
    />
  );
}
