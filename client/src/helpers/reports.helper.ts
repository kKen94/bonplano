import type { Report } from 'core';
import { LONGER_BY_CHANCE, PAUSES, TIME_TO_TAKE_BACK } from '@/constants/reports';
import { drawNumber } from '@/helpers/draw-number.helper';
import { findKept, readKept, writeKept } from '@/helpers/kept-reports.helper';
import { sendReport } from '@/helpers/send-report.helper';
import type { KeptReport } from '@/models/kept-report.model';
import type { Reports } from '@/models/reports.model';

/** How long to wait after some failures in a row, in milliseconds. */
function pauseAfter(failures: number): number {
  // Each pause is longer than the one before: it is the longest of as many as the failures.
  return Math.max(...PAUSES.slice(0, failures)) * (1 + Math.random() * LONGER_BY_CHANCE);
}

/**
 * Keeps what this phone reports, and sends it one report at a time. Each one stays on the phone until the api says that
 * it has it: a phone without a connection loses nothing, and the same report sent twice counts once.
 */
export function createReports(): Reports {
  const listeners = new Set<() => void>();
  let kept: readonly KeptReport[] | null = null;
  let isStored = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isSending = false;
  let failures = 0;

  /** What there is now. The app can be open in another tab too, so it is read again, unless the browser keeps nothing. */
  const readAgain = (): readonly KeptReport[] => (kept === null || isStored ? readKept() : kept);

  const change = (make: (now: readonly KeptReport[]) => readonly KeptReport[]): void => {
    kept = make(readAgain());
    isStored = writeKept(kept);
    listeners.forEach(listener => {
      listener();
    });
  };

  const sendIn = (milliseconds: number): void => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      void sendNext();
    }, milliseconds);
  };

  const sendNext = async (): Promise<void> => {
    const next = readAgain().find(({ step }) => step === 'waiting');

    if (next === undefined || isSending) {
      return;
    }

    isSending = true;
    const outcome = await sendReport(next.report);
    isSending = false;

    if (outcome === 'later') {
      failures += 1;
      sendIn(pauseAfter(failures));

      return;
    }

    failures = 0;
    change(now => now.map(one => (one.report.id === next.report.id ? { ...one, step: outcome } : one)));
    await sendNext();
  };

  return {
    kept: {
      read: () => {
        kept ??= readKept();

        return kept;
      },
      follow: listener => {
        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },
    },
    add: (report, name, day) => {
      const whole = { ...report, id: drawNumber() } as Report;

      change(now => (findKept(now, report) ? now : [...now, { report: whole, step: 'waiting', day, name }]));
      sendIn(report.kind === 'closure' ? TIME_TO_TAKE_BACK : 0);
    },
    forget: id => {
      change(now => now.filter(({ report }) => report.id !== id));
    },
    send: () => {
      clearTimeout(timer);
      void sendNext();
    },
  };
}
