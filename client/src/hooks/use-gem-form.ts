import { use, useState } from 'react';
import { EMPTY_GEM } from '@/constants/gems';
import { MemoryContext } from '@/constants/memory-context';
import { nowIn } from '@/helpers/clock.helper';
import { answerTo, nameIn, toReport } from '@/helpers/gem-draft.helper';
import { findKept } from '@/helpers/kept-reports.helper';
import { useReports } from '@/hooks/use-reports';
import type { CityEntry } from '@/models/city-data.model';
import type { GemAnswer, GemForm } from '@/models/gem-form.model';

/** Follows what somebody says of a place that they want to report, and sends it. */
export function useGemForm({ id, timeZone }: CityEntry): GemForm {
  const { reports } = use(MemoryContext);
  const kept = useReports();
  const [draft, setDraft] = useState(EMPTY_GEM);
  const [answer, setAnswer] = useState<GemAnswer | null>(null);

  return {
    draft,
    answer,
    change: changes => {
      setDraft({ ...draft, ...changes });
      setAnswer(null);
    },
    send: () => {
      const report = toReport(draft, id);
      const said = answerTo(draft, findKept(kept, report));
      setAnswer(said);

      if ('name' in said) {
        reports.add(report, nameIn(draft), nowIn(timeZone, Date.now()).date);
        // Who lives there may have more than one.
        setDraft({ ...EMPTY_GEM, isLocal: true });
      }
    },
  };
}
