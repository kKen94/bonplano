import { KEPT_FOR, ON_ITS_WAY } from '@/constants/loading';
import type { Followed } from '@/models/followed.model';
import type { Loading } from '@/models/loading.model';

/**
 * Lets a page follow a long work done one step at a time: between a step and the next the page is drawn, and answers to
 * who taps it. When nobody follows it any more it stops, and goes on from there when somebody does again. If a step
 * breaks, whoever reads it gets the error: they would wait for ever otherwise.
 *
 * @param first what there is before the first step.
 * @param steps the work: each step gives everything that there is so far.
 */
export function followSteps<Value>(first: Value, steps: Iterator<Value, void>): Followed<Value> {
  const listeners = new Set<() => void>();
  let value = first;
  let failure: Error | null = null;
  let isOver = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const tell = (): void => {
    listeners.forEach(listener => {
      listener();
    });
  };
  const goOn = (): void => {
    if (timer === null && !isOver && listeners.size > 0) {
      timer = setTimeout(takeStep, 0);
    }
  };
  const takeStep = (): void => {
    timer = null;

    try {
      const step = steps.next();

      if (step.done) {
        isOver = true;

        return;
      }

      value = step.value;
    } catch (cause) {
      failure = new Error('A step of a long work broke.', { cause });
      isOver = true;
    }

    tell();
    goOn();
  };

  return {
    read: () => {
      if (failure !== null) {
        throw failure;
      }

      return value;
    },
    follow: listener => {
      listeners.add(listener);
      goOn();

      return () => {
        listeners.delete(listener);

        if (listeners.size === 0 && timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      };
    },
  };
}

/**
 * Loads something the first time somebody follows it, and keeps it for whoever comes after. What does not arrive is not
 * kept: who follows it is told, and can ask for it again. What has been there for hours is loaded again, for whoever
 * comes next: until it arrives, and if it does not, there is what was there.
 */
export function followLoad<Value>(load: () => Promise<Value>): Followed<Loading<Value>> {
  const listeners = new Set<() => void>();
  let state: Loading<Value> = ON_ITS_WAY;
  let startedAt = Number.NEGATIVE_INFINITY;

  const change = (next: Loading<Value>): void => {
    state = next;
    listeners.forEach(listener => {
      listener();
    });
  };
  const start = (): void => {
    startedAt = Date.now();
    load().then(
      value => {
        change({ status: 'ready', value });
      },
      () => {
        change(state.status === 'ready' ? state : { status: 'failed', retry });
      },
    );
  };
  const retry = (): void => {
    change(ON_ITS_WAY);
    start();
  };

  return {
    read: () => state,
    follow: listener => {
      listeners.add(listener);

      if (Date.now() - startedAt > KEPT_FOR) {
        start();
      }

      return () => {
        listeners.delete(listener);
      };
    },
  };
}
