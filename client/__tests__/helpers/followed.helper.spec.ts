import { KEPT_FOR } from '@/constants/loading';
import { followLoad, followSteps } from '@/helpers/followed.helper';
import type { Loading } from '@/models/loading.model';

beforeEach(() => {
  jest.useFakeTimers();
});

describe('a work done one step at a time', () => {
  function* counting(): Generator<number, void> {
    yield 1;
    yield 2;
    yield 3;
  }

  it('Given nobody who follows it, When time goes by, Then nothing is done', () => {
    const { read } = followSteps(0, counting());

    jest.runAllTimers();

    expect(read()).toBe(0);
  });

  it('Given somebody who follows it, When time goes by, Then they are told of each step', () => {
    const seen: number[] = [];
    const { follow, read } = followSteps(0, counting());
    follow(() => {
      seen.push(read());
    });
    expect(read()).toBe(0);

    jest.runAllTimers();

    expect(seen).toEqual([1, 2, 3]);
    expect(read()).toBe(3);
  });

  it('Given two who follow it, When one stops, Then the other goes on', () => {
    const first = jest.fn();
    const second = jest.fn();
    const { follow } = followSteps(0, counting());
    const stop = follow(first);
    follow(second);
    jest.advanceTimersToNextTimer();

    stop();
    jest.runAllTimers();

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(3);
  });

  it('Given everybody stopped halfway, When somebody comes back, Then it goes on from there', () => {
    const { follow, read } = followSteps(0, counting());
    const stop = follow(jest.fn());
    jest.advanceTimersToNextTimer();
    stop();
    jest.runAllTimers();
    expect(read()).toBe(1);

    follow(jest.fn());
    jest.runAllTimers();

    expect(read()).toBe(3);
  });

  it('Given a work that breaks halfway, When somebody reads it, Then they get the error, and nobody waits for ever', () => {
    function* breaking(): Generator<number, void> {
      yield 1;
      throw new TypeError('a step that cannot be done');
    }
    const told = jest.fn();
    const { follow, read } = followSteps(0, breaking());
    follow(told);
    jest.advanceTimersToNextTimer();
    expect(read()).toBe(1);

    jest.runAllTimers();

    expect(told).toHaveBeenCalledTimes(2);
    expect(read).toThrow(expect.objectContaining({ cause: new TypeError('a step that cannot be done') }) as Error);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('Given a work that is over, When somebody stops following it, or starts, Then there is nothing more to do', () => {
    const { follow, read } = followSteps(0, counting());
    const stop = follow(jest.fn());
    jest.runAllTimers();
    stop();
    const late = jest.fn();

    follow(late);
    jest.runAllTimers();

    expect(late).not.toHaveBeenCalled();
    expect(read()).toBe(3);
  });
});

describe('something that is loaded', () => {
  /** Asks again for what did not arrive. */
  function retry(state: Loading<unknown>): void {
    if (state.status !== 'failed') {
      throw new Error(`It is "${state.status}".`);
    }

    state.retry();
  }

  it('Given nobody who follows it, When it is read, Then nobody has asked for it', () => {
    const load = jest.fn(() => Promise.resolve('here'));

    expect(followLoad(load).read()).toEqual({ status: 'loading' });
    expect(load).not.toHaveBeenCalled();
  });

  it('Given two who follow it, When it arrives, Then it was asked for once, and both are told', async () => {
    const load = jest.fn(() => Promise.resolve('here'));
    const [first, second] = [jest.fn(), jest.fn()];
    const { follow, read } = followLoad(load);
    follow(first);
    follow(second);

    await jest.advanceTimersByTimeAsync(0);

    expect(read()).toEqual({ status: 'ready', value: 'here' });
    expect(load).toHaveBeenCalledTimes(1);
    expect([first, second].map(({ mock }) => mock.calls.length)).toEqual([1, 1]);
  });

  it('Given who stopped following it, When it arrives, Then they are not told', async () => {
    const listener = jest.fn();
    const { follow } = followLoad(() => Promise.resolve('here'));
    follow(listener)();

    await jest.advanceTimersByTimeAsync(0);

    expect(listener).not.toHaveBeenCalled();
  });

  it('Given it does not arrive, When it is asked for again, Then it is on its way, and then it is there', async () => {
    const load = jest.fn(() => Promise.resolve('here'));
    load.mockRejectedValueOnce(new Error('There is no connection.'));
    const { follow, read } = followLoad(load);
    follow(jest.fn());
    await jest.advanceTimersByTimeAsync(0);
    expect(read()).toMatchObject({ status: 'failed' });

    retry(read());
    expect(read()).toEqual({ status: 'loading' });
    await jest.advanceTimersByTimeAsync(0);

    expect(read()).toEqual({ status: 'ready', value: 'here' });
  });

  it('Given it has been there for half a day, When somebody comes, Then it is loaded again behind what is there', async () => {
    const load = jest.fn(() => Promise.resolve('new'));
    load.mockResolvedValueOnce('old');
    const { follow, read } = followLoad(load);
    follow(jest.fn());
    await jest.advanceTimersByTimeAsync(KEPT_FOR);
    follow(jest.fn());
    expect(load).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(1);
    follow(jest.fn());
    expect(read()).toEqual({ status: 'ready', value: 'old' });
    await jest.advanceTimersByTimeAsync(0);

    expect(read()).toEqual({ status: 'ready', value: 'new' });
  });

  it('Given it is loaded again, When it does not arrive, Then there is still what was there', async () => {
    const load = jest.fn<Promise<string>, []>(() => Promise.reject(new Error('There is no connection.')));
    load.mockResolvedValueOnce('old');
    const { follow, read } = followLoad(load);
    follow(jest.fn());
    await jest.advanceTimersByTimeAsync(KEPT_FOR + 1);

    follow(jest.fn());
    await jest.advanceTimersByTimeAsync(0);

    expect(load).toHaveBeenCalledTimes(2);
    expect(read()).toEqual({ status: 'ready', value: 'old' });
  });
});
