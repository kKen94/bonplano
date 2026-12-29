import { mkdtemp, readdir, rm, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader } from '../../src/helpers/reader.helper.ts';

vi.mock('node:timers/promises', async () => {
  const { waitNoTime } = await import('../fixtures/waits.fixture.ts');

  return { setTimeout: waitNoTime };
});

const TABLE = 'https://data.example/table';
const PAGE = 'https://a-site.example/events/7';
const ROBOTS = 'https://a-site.example/robots.txt';

/** What each address answers: a text, or the number of what went wrong. */
type Answers = Readonly<Record<string, string | number>>;

describe('createReader', () => {
  let folder = '';
  const ask = vi.fn<typeof fetch>();

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'reader-'));
    vi.stubGlobal('fetch', ask);
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    await rm(folder, { recursive: true });
  });

  /** The addresses that were asked, in their order. */
  function asked(): string[] {
    return ask.mock.calls.map(([url]) => addressOf(url));
  }

  function answerWith(answers: Answers): void {
    ask.mockImplementation(url => {
      const answer = answers[addressOf(url)] ?? 404;

      return Promise.resolve(
        typeof answer === 'number' ? new Response('nothing', { status: answer }) : new Response(answer),
      );
    });
  }

  /** Makes everything that was kept so many days older. */
  async function letDaysPass(days: number): Promise<void> {
    const then = new Date(Date.now() - days * 86_400_000);

    for (const file of await readdir(folder)) {
      await utimes(join(folder, file), then, then);
    }
  }

  describe('readData', () => {
    it('Given an address, When it is read twice in a day, Then it is asked once', async () => {
      answerWith({ [TABLE]: 'a table' });

      const reader = createReader(folder);

      await expect(reader.readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
      await expect(reader.readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
      // Another run of the program finds it too.
      await expect(createReader(folder).readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
      expect(asked()).toEqual([TABLE]);
    });

    it('Given what was read two days ago, When it is good for one, Then it is asked again', async () => {
      answerWith({ [TABLE]: 'a table' });
      await createReader(folder).readData(TABLE, { days: 1 });
      await letDaysPass(2);
      answerWith({ [TABLE]: 'a newer table' });

      await expect(createReader(folder).readData(TABLE, { days: 3 })).resolves.toEqual(Buffer.from('a table'));
      await expect(createReader(folder).readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a newer table'));
    });

    it('Given a question, When it is asked, Then it is sent, and its answer is not the one of another', async () => {
      ask.mockImplementation((_, options) => {
        const body = options?.body;

        return Promise.resolve(
          new Response(body instanceof URLSearchParams ? `about ${body.get('data') ?? ''}` : 'all'),
        );
      });

      const reader = createReader(folder);

      await expect(reader.readData(TABLE, { days: 1, question: 'bars' })).resolves.toEqual(Buffer.from('about bars'));
      await expect(reader.readData(TABLE, { days: 1, question: 'beds' })).resolves.toEqual(Buffer.from('about beds'));
      await expect(reader.readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('all'));
      expect(ask.mock.calls.map(([, options]) => options?.method)).toEqual(['POST', 'POST', undefined]);
    });

    it('Given any address, When it is asked, Then the program names nobody', async () => {
      answerWith({ [TABLE]: 'a table' });
      await createReader(folder).readData(TABLE, { days: 1 });

      expect(ask.mock.calls[0]?.[1]?.headers).toEqual({ 'User-Agent': 'trip-planner-prototype/0.1' });
    });

    it('Given the server of the map, When it is asked, Then it knows whose program it is, and where to find who makes it', async () => {
      const map = 'https://overpass.private.coffee/api/interpreter';

      answerWith({ [map]: 'the places' });
      await createReader(folder).readData(map, { days: 1, question: 'which places?' });

      expect(ask.mock.calls[0]?.[1]?.headers).toEqual({
        'User-Agent': 'Bonplano (+https://github.com/kKen94/bonplano)',
      });
    });

    it.each([404, 410])('Given data that is gone (%d), When it is read, Then the program stops', async status => {
      answerWith({ [TABLE]: status });

      await expect(createReader(folder).readData(TABLE, { days: 1 })).rejects.toThrow(
        `${TABLE} is not there any more.`,
      );
      expect(asked()).toEqual([TABLE]);
    });

    it('Given a server that is tired, When it is asked, Then it has more time before each new try', async () => {
      ask
        .mockResolvedValueOnce(new Response('', { status: 503 }))
        .mockRejectedValueOnce(new Error('no route'))
        .mockResolvedValueOnce(new Response('a table'));

      await expect(createReader(folder).readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
      expect(vi.mocked(wait).mock.calls).toEqual([[1000], [10_000], [20_000]]);
    });

    it('Given a server that does not answer, When what was read before will do, Then it is used, and asked again tomorrow', async () => {
      answerWith({ [TABLE]: 'a table' });
      await createReader(folder).readData(TABLE, { days: 1 });
      await letDaysPass(3);
      answerWith({ [TABLE]: 503 });

      const reader = createReader(folder);

      await expect(reader.readData(TABLE, { days: 1, daysWhenBusy: 14 })).resolves.toEqual(Buffer.from('a table'));
      // It is as old as before: when the server is back, it is asked.
      answerWith({ [TABLE]: 'a newer table' });
      await expect(reader.readData(TABLE, { days: 1, daysWhenBusy: 14 })).resolves.toEqual(
        Buffer.from('a newer table'),
      );
    });

    it.each([
      ['too old', 15, { days: 1, daysWhenBusy: 14 }],
      ['of who needs it fresh', 3, { days: 1 }],
    ])(
      'Given a server that does not answer, When what was read is %s, Then the program stops',
      async (_, days, options) => {
        answerWith({ [TABLE]: 'a table' });
        await createReader(folder).readData(TABLE, { days: 1 });
        await letDaysPass(days);
        answerWith({ [TABLE]: 503 });

        await expect(createReader(folder).readData(TABLE, options)).rejects.toThrow('it answers 503');
      },
    );

    it('Given a server that says no, When it is asked, Then nobody insists', async () => {
      answerWith({ [TABLE]: 403 });

      await expect(createReader(folder).readData(TABLE, { days: 1 })).rejects.toThrow(
        `${TABLE} cannot be read: it answers 403.`,
      );
      expect(asked()).toEqual([TABLE]);
    });

    it('Given an answer that stopped halfway, When it is read, Then it is asked again and never kept', async () => {
      ask.mockResolvedValueOnce(new Response('[1, 2')).mockResolvedValueOnce(new Response('[1, 2, 3]'));

      const isWhole = (answer: Buffer): boolean => answer.toString('utf8').endsWith(']');
      const reader = createReader(folder);

      await expect(reader.readData(TABLE, { days: 1, isWhole })).resolves.toEqual(Buffer.from('[1, 2, 3]'));
      await expect(reader.readData(TABLE, { days: 1, isWhole })).resolves.toEqual(Buffer.from('[1, 2, 3]'));
      expect(ask).toHaveBeenCalledTimes(2);
    });

    it('Given a connection that breaks while the answer arrives, When it is read, Then it is asked again', async () => {
      const broken = new Response('a tab');

      vi.spyOn(broken, 'arrayBuffer').mockRejectedValue(new TypeError('terminated'));
      ask.mockResolvedValueOnce(broken).mockResolvedValueOnce(new Response('a table'));

      await expect(createReader(folder).readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
    });

    it.each([
      ['it answers 503', () => Promise.resolve(new Response('', { status: 503 }))],
      ['Error: no route', () => Promise.reject(new Error('no route'))],
      ['its answer is not whole', () => Promise.resolve(new Response('We are busy.'))],
    ])('Given a server that never recovers (%s), When it is asked, Then the program says why', async (why, answer) => {
      const isWhole = (text: Buffer): boolean => text.toString('utf8') === 'a table';

      ask.mockImplementation(answer);

      await expect(createReader(folder).readData(TABLE, { days: 1, isWhole })).rejects.toThrow(
        `${TABLE} cannot be read: ${why}.`,
      );

      const waits = vi.mocked(wait).mock.calls.map(([milliseconds]) => Number(milliseconds));

      expect(waits.slice(0, 6)).toEqual([1000, 10_000, 20_000, 30_000, 30_000, 30_000]);
      // It gives up after a quarter of an hour: the last pause begins before, and ends just after.
      expect(waits.reduce((sum, milliseconds) => sum + milliseconds, 0)).toBe(901_000);
      // What went wrong is not kept: tomorrow it may work.
      await expect(readdir(folder)).resolves.toEqual([]);
    });

    it('Given open data that has moved, When it is read, Then it is followed', async () => {
      ask.mockResolvedValueOnce(
        Object.defineProperties(new Response('a table'), {
          redirected: { value: true },
          url: { value: 'https://files.example/table' },
        }),
      );

      await expect(createReader(folder).readData(TABLE, { days: 1 })).resolves.toEqual(Buffer.from('a table'));
      expect(asked()).toEqual([TABLE]);
    });
  });

  describe('readPage', () => {
    it('Given a site that lets programs in, When its pages are read, Then its rules are asked once', async () => {
      answerWith({ [ROBOTS]: 'User-agent: *\nDisallow: /search', [PAGE]: 'a concert', [`${PAGE}0`]: 'a show' });

      const reader = createReader(folder);

      await expect(reader.readPage(PAGE, { days: 7 })).resolves.toBe('a concert');
      await expect(reader.readPage(`${PAGE}0`, { days: 7 })).resolves.toBe('a show');
      expect(asked()).toEqual([ROBOTS, PAGE, `${PAGE}0`]);
    });

    it('Given a page that programs may not open, When it is wanted, Then it is not even asked for', async () => {
      answerWith({ [ROBOTS]: 'User-agent: *\nDisallow: /events', [PAGE]: 'a concert' });

      await expect(createReader(folder).readPage(PAGE, { days: 7 })).resolves.toBeNull();
      expect(asked()).toEqual([ROBOTS]);
    });

    it('Given a site that shuts out the programs of the AIs, When one of them wants a page, Then it stays out', async () => {
      answerWith({ [ROBOTS]: 'User-agent: *\nAllow: /\n\nUser-agent: an-ai\nDisallow: /', [PAGE]: 'a concert' });

      await expect(createReader(folder, ['*', 'an-ai']).readPage(PAGE, { days: 7 })).resolves.toBeNull();
      await expect(createReader(folder).readPage(PAGE, { days: 7 })).resolves.toBe('a concert');
    });

    it('Given a site that wants a minute between its pages, When one is read, Then it is left alone', async () => {
      answerWith({ [ROBOTS]: 'User-agent: *\nCrawl-delay: 60', [PAGE]: 'a concert' });

      await expect(createReader(folder).readPage(PAGE, { days: 1 })).resolves.toBeNull();
      expect(asked()).toEqual([ROBOTS]);
    });

    it.each([
      ['1', null],
      ['0', 'a concert'],
    ])(
      'Given a page whose header says %s to who reserves it, When it is read, Then there is %s',
      async (value, expected) => {
        ask.mockImplementation(() => {
          return Promise.resolve(new Response('a concert', { headers: { 'TDM-Reservation': value } }));
        });

        await expect(createReader(folder).readPage(PAGE, { days: 1 })).resolves.toBe(expected);
      },
    );

    it('Given a site that asks for a pause between two pages, When they are read, Then it has it', async () => {
      answerWith({ [ROBOTS]: 'User-agent: *\nCrawl-delay: 10', [PAGE]: 'a concert' });

      const reader = createReader(folder);

      await reader.readPage(PAGE, { days: 7 });
      // It is on the disk: nobody waits for it.
      await reader.readPage(PAGE, { days: 7 });
      expect(vi.mocked(wait).mock.calls).toEqual([[1000], [9000], [1000]]);
    });

    it('Given a reader with little patience, When a page does not answer, Then it gives up sooner', async () => {
      answerWith({ [ROBOTS]: '', [PAGE]: 503 });

      await expect(createReader(folder, ['*'], 1).readPage(PAGE, { days: 7 })).rejects.toThrow('it answers 503');
      // The rules, and four times the page: after 1, 10, 20 and 30 seconds.
      expect(asked()).toEqual([ROBOTS, PAGE, PAGE, PAGE, PAGE]);
    });

    describe('of a page that has moved to another site', () => {
      const MOVED = 'https://another-site.example/a-page';

      function moveWith(robots: string): void {
        ask.mockImplementation(url => {
          const page = new Response(addressOf(url).endsWith('/robots.txt') ? robots : 'a concert');

          return Promise.resolve(
            addressOf(url) === PAGE
              ? Object.defineProperties(page, { redirected: { value: true }, url: { value: MOVED } })
              : page,
          );
        });
      }

      it.each([
        ['User-agent: *\nDisallow: /a-', null],
        ['User-agent: *\nDisallow: /b-', 'a concert'],
      ])('Given the rules %j of that one, When it is read, Then there is %j', async (robots, expected) => {
        moveWith(robots);

        await expect(createReader(folder).readPage(PAGE, { days: 1 })).resolves.toBe(expected);
        expect(asked()).toEqual([ROBOTS, PAGE, 'https://another-site.example/robots.txt']);
      });

      it.each([
        ['a-site.example', null],
        ['another-site.example', 'a concert'],
      ])('Given that it has to be of %s, When it is read, Then there is %j', async (publisher, expected) => {
        moveWith('');

        await expect(createReader(folder).readPage(PAGE, { days: 1, publisher })).resolves.toBe(expected);
      });
    });

    it('Given a site without rules, When a page is read, Then it is open to everybody', async () => {
      answerWith({ [PAGE]: 'a concert' });

      await expect(createReader(folder).readPage(PAGE, { days: 7 })).resolves.toBe('a concert');
    });

    it('Given a page that is gone, When it is read again the day after, Then nobody asks for it twice', async () => {
      answerWith({ [ROBOTS]: '' });

      await expect(createReader(folder).readPage(PAGE, { days: 7 })).resolves.toBeNull();
      await expect(createReader(folder).readPage(PAGE, { days: 7 })).resolves.toBeNull();
      expect(asked()).toEqual([ROBOTS, PAGE]);
    });
  });
});

/** The reader always asks for a text, never for an object. */
function addressOf(url: Parameters<typeof fetch>[0]): string {
  return typeof url === 'string' ? url : '';
}
