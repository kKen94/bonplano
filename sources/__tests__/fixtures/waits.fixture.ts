import { vi } from 'vitest';

/** Waits without waiting: only the clock goes on. Whoever uses it gives the clock back, with `vi.useRealTimers()`. */
export const waitNoTime = vi.fn((milliseconds: number) => {
  vi.setSystemTime(Date.now() + milliseconds);

  return Promise.resolve();
});
