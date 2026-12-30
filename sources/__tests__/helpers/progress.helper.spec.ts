import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTeller, gigabytes } from '../../src/helpers/progress.helper.ts';

// A disk with five million free blocks.
vi.mock('node:fs/promises', () => ({ statfs: () => Promise.resolve({ bavail: 5_000_000, bsize: 4096 }) }));

describe('createTeller', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Given work that has gone on for a while, When something is done, Then it says when, and how much room there is', async () => {
    const told: string[] = [];
    const tell = createTeller(text => told.push(text), 'work');

    vi.setSystemTime(Date.now() + 90 * 60_000);
    await tell('the points are read');

    expect(told).toEqual([
      expect.stringMatching(/^- 90 min, \d+\.\d GB of memory, 20\.5 GB free on the disk: the points are read\.\n$/),
    ]);
  });
});

describe('gigabytes', () => {
  it('Given some bytes, When they are written, Then they are thousands of millions', () => {
    expect([0, 96_568_245_666, 1_060_000_000].map(gigabytes)).toEqual(['0.0', '96.6', '1.1']);
  });
});
