import Storage from 'expo-sqlite/kv-store';
import { KEPT_REPORTS, TIME_TO_TAKE_BACK } from '@/constants/reports';
import { createReports } from '@/helpers/reports.helper';
import type { KeptReport } from '@/models/kept-report.model';
import type { Reports } from '@/models/reports.model';
import { EVERYTHING, NOW, WEDNESDAY } from '../fixtures/city.fixture';
import { CLOSURE, GEM, WANTED, keepOnThePhone, kept } from '../fixtures/reports.fixture';
import { reportsSent, serve, serveNothing } from '../fixtures/site.fixture';

const MINUTE = 60_000;

/** Lets some time go by, and whatever was waiting for it happen. */
const wait = (milliseconds: number): Promise<void> => jest.advanceTimersByTimeAsync(milliseconds);

const stepsOf = (reports: Reports): string[] => reports.kept.read().map(({ name, step }) => `${name}: ${step}`);

/** An api that answers in one way until it is told otherwise. */
function answers(status: number, said: unknown): jest.SpiedFunction<typeof fetch> {
  return jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() =>
      Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(said) } as Response),
    );
}

beforeEach(() => {
  // This clock stands still until a test moves it: here a thousandth of a second makes the difference.
  jest.useFakeTimers({ now: NOW });
  // No chance in these tests: the pauses are the shortest ones.
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

describe('what a phone reports', () => {
  it('Given a gem, When it is reported, Then it leaves at once, and whoever shows it is told of each step', async () => {
    const site = serve(EVERYTHING);
    const reports = createReports();
    const listener = jest.fn();
    const stop = reports.kept.follow(listener);

    reports.add(GEM, 'Osteria del Sole', WEDNESDAY);
    expect(stepsOf(reports)).toEqual(['Osteria del Sole: waiting']);
    await wait(0);

    expect(stepsOf(reports)).toEqual(['Osteria del Sole: received']);
    expect(reportsSent(site)).toEqual([{ ...GEM, id: '00000000-0000-0000-0000-000000000001' }]);
    expect(listener).toHaveBeenCalledTimes(2);

    stop();
    reports.add(WANTED, 'Lisbon', WEDNESDAY);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('Given a report that was received, When the app opens again, Then it is there, and is not sent again', async () => {
    const site = serve(EVERYTHING);
    createReports().add(GEM, 'Osteria del Sole', WEDNESDAY);
    await wait(0);

    const opened = createReports();
    opened.send();
    await wait(MINUTE);

    expect(stepsOf(opened)).toEqual(['Osteria del Sole: received']);
    expect(reportsSent(site)).toHaveLength(1);
  });

  it('Given a gem that is there already, When it is reported again, Then it counts once', async () => {
    const site = serve(EVERYTHING);
    const reports = createReports();

    reports.add(GEM, 'Osteria del Sole', WEDNESDAY);
    reports.add({ ...GEM, purposes: ['pizza'] }, 'Osteria del Sole', WEDNESDAY);
    await wait(0);

    expect(reportsSent(site)).toHaveLength(1);
    expect(reports.kept.read()).toHaveLength(1);
  });

  it('Given many at once, When they leave, Then they go one after the other, the oldest first', async () => {
    keepOnThePhone([
      kept(GEM, { step: 'waiting' }),
      { ...kept(WANTED, { step: 'waiting' }), report: { ...WANTED, id: '22222222-2222-4222-8222-222222222222' } },
    ] satisfies KeptReport[]);
    const site = serve(EVERYTHING);
    const reports = createReports();

    reports.send();
    // Somebody who goes and comes back does not send them twice.
    reports.send();
    expect(reportsSent(site)).toHaveLength(1);
    await wait(0);

    expect(reportsSent(site)).toMatchObject([{ kind: 'gem' }, { kind: 'city' }]);
  });

  it('Given a phone without a connection, When it keeps trying, Then each pause is longer, up to half an hour', async () => {
    const site = serveNothing();
    const reports = createReports();
    reports.add(GEM, 'Osteria del Sole', WEDNESDAY);
    await wait(0);
    const tries = [reportsSent(site).length];

    for (const minutes of [1, 5, 15, 30, 30]) {
      await wait(minutes * MINUTE - 1);
      tries.push(reportsSent(site).length);
      await wait(1);
    }

    expect(tries).toEqual([1, 1, 2, 3, 4, 5]);
    expect(stepsOf(reports)).toEqual(['Osteria del Sole: waiting']);

    // The connection is back, and so is somebody: there is no pause to wait for.
    serve(EVERYTHING);
    reports.send();
    await wait(0);
    expect(stepsOf(reports)).toEqual(['Osteria del Sole: received']);
    expect(reportsSent(site)).toHaveLength(7);
  });

  it('Given a pause, When chance makes it longer, Then it is at most half as much again', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(1);
    const site = serveNothing();
    createReports().add(GEM, 'Osteria del Sole', WEDNESDAY);
    await wait(0);

    await wait(1.5 * MINUTE - 1);
    expect(reportsSent(site)).toHaveLength(1);
    await wait(1);
    expect(reportsSent(site)).toHaveLength(2);
  });

  it('Given a report that the api sends back, When time goes by, Then it is not sent again', async () => {
    const site = answers(400, { error: 'invalid' });
    const reports = createReports();

    reports.add(GEM, 'Osteria del Sole', WEDNESDAY);
    await wait(60 * MINUTE);

    expect(stepsOf(reports)).toEqual(['Osteria del Sole: refused']);
    expect(reportsSent(site)).toHaveLength(1);
  });
});

describe('a place found closed', () => {
  it('Given somebody who says it, When ten seconds have passed, Then it leaves', async () => {
    const site = serve(EVERYTHING);
    const reports = createReports();

    reports.add(CLOSURE, 'Trattoria Alfa', WEDNESDAY);
    await wait(TIME_TO_TAKE_BACK - 1);
    expect(reportsSent(site)).toEqual([]);

    await wait(1);
    expect(reportsSent(site)).toMatchObject([CLOSURE]);
  });

  it('Given somebody who touched the wrong button, When they say so, Then nobody ever knows', async () => {
    const site = serve(EVERYTHING);
    const reports = createReports();
    reports.add(CLOSURE, 'Trattoria Alfa', WEDNESDAY);

    reports.forget(reports.kept.read()[0]?.report.id ?? '');
    await wait(60 * MINUTE);

    expect(reports.kept.read()).toEqual([]);
    expect(reportsSent(site)).toEqual([]);
    expect(Storage.getItemSync(KEPT_REPORTS)).toBe('[]');
  });
});

describe('an app that is open twice', () => {
  it('Given a report made in the other one, When one is made here, Then both stay', async () => {
    serve(EVERYTHING);
    const here = createReports();
    expect(here.kept.read()).toEqual([]);
    createReports().add(GEM, 'Osteria del Sole', WEDNESDAY);

    here.add(WANTED, 'Lisbon', WEDNESDAY);
    await wait(0);

    expect(here.kept.read().map(({ name }) => name)).toEqual(['Osteria del Sole', 'Lisbon']);
  });
});
