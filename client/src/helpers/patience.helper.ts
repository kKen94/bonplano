import { PATIENCE } from '@/constants/fetching';

/** Does something with the network, and gives it up when it takes too long: whoever waits would wait for ever. */
export async function withPatience<Value>(work: (signal: AbortSignal) => Promise<Value>): Promise<Value> {
  const waiting = new AbortController();
  const timer = setTimeout(() => {
    waiting.abort();
  }, PATIENCE);

  try {
    return await work(waiting.signal);
  } finally {
    clearTimeout(timer);
  }
}
