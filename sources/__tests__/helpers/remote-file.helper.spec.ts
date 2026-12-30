import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openRemoteFile } from '../../src/helpers/remote-file.helper.ts';
import { waitNoTime } from '../fixtures/waits.fixture.ts';

vi.mock('node:timers/promises', async () => {
  const waits = await import('../fixtures/waits.fixture.ts');

  return { setTimeout: waits.waitNoTime };
});

const FILE = 'https://bucket.example/planet';

describe('openRemoteFile', () => {
  const ask = vi.fn<typeof fetch>();
  const whole = Buffer.from('0123456789');

  beforeEach(() => {
    waitNoTime.mockClear();
    vi.stubGlobal('fetch', ask);
  });

  afterEach(() => {
    ask.mockReset();
    vi.useRealTimers();
  });

  it('Given a file, When a piece is read, Then only its bytes are asked for, and without a pause', async () => {
    ask.mockResolvedValueOnce(new Response(whole.subarray(2, 5), { status: 206 }));

    await expect(openRemoteFile(FILE, 10).read(2, 5)).resolves.toEqual(Buffer.from('234'));

    expect(ask).toHaveBeenCalledExactlyOnceWith(
      FILE,
      expect.objectContaining({
        headers: { 'User-Agent': 'trip-planner-prototype/0.1', Range: 'bytes=2-4' },
      }),
    );
    expect(waitNoTime).toHaveBeenCalledExactlyOnceWith(0);
  });

  it('Given a server that breaks, and then a piece that is cut short, When it is asked again, Then the piece is whole', async () => {
    ask
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new Error('the connection was closed'))
      .mockResolvedValueOnce(new Response(whole.subarray(2, 4), { status: 206 }))
      .mockResolvedValueOnce(new Response(whole.subarray(2, 5), { status: 206 }));

    await expect(openRemoteFile(FILE, 10).read(2, 5)).resolves.toEqual(Buffer.from('234'));

    expect(waitNoTime.mock.calls).toEqual([[0], [1000], [10_000], [30_000]]);
  });

  it('Given a server that would send the whole file, When a piece is asked for, Then nobody downloads it', async () => {
    const answer = new Response(whole, { status: 200 });
    const body = answer.body;

    ask.mockResolvedValueOnce(answer);

    await expect(openRemoteFile(FILE, 10).read(2, 5)).rejects.toThrow(
      `${FILE} from byte 2 cannot be read: it answers 200.`,
    );

    // Whoever cancels an answer cannot read it any more.
    await expect(body?.getReader().read()).resolves.toEqual({ done: true, value: undefined });
  });
});
