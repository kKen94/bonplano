import { useEffect } from 'react';
import { AppState } from 'react-native';
import type { Reports } from '@/models/reports.model';

/**
 * Sends what this phone has reported and nobody has received yet: when the app opens, when somebody comes back to it and
 * when they leave it, because they may not come back.
 */
export function useSentReports({ send }: Reports): void {
  useEffect(() => {
    send();
    const listening = AppState.addEventListener('change', send);

    return () => {
      listening.remove();
    };
  }, [send]);
}
