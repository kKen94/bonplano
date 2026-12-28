import { use } from 'react';
import { MemoryContext } from '@/constants/memory-context';
import { NO_REPORTS } from '@/constants/reports';
import { useFollowed } from '@/hooks/use-followed';
import type { KeptReport } from '@/models/kept-report.model';

/** What this phone has reported, for whoever shows it: it is drawn again when one is added, or received. */
export function useReports(): readonly KeptReport[] {
  return useFollowed(use(MemoryContext).reports.kept, NO_REPORTS);
}
