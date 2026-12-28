import { type CityFiles, REPORTS_PATH } from 'core';
import { siteFiles } from './city.fixture';

type Site = jest.SpiedFunction<typeof fetch>;

/** Answers in the place of the site, with the files of some cities, and of the api: it receives whatever it is sent. */
export function serve(...cities: readonly CityFiles[]): Site {
  const files: Readonly<Record<string, unknown>> = { ...siteFiles(...cities), [REPORTS_PATH]: { received: true } };

  return jest.spyOn(globalThis, 'fetch').mockImplementation(address => {
    const file = typeof address === 'string' ? files[address] : undefined;
    const answer = {
      ok: file !== undefined,
      status: file === undefined ? 404 : 200,
      json: () => Promise.resolve(file),
    };

    return Promise.resolve(answer as Response);
  });
}

/** What the app has reported so far, as it was sent. */
export function reportsSent(site: Site): unknown[] {
  return site.mock.calls.flatMap(([address, options]) =>
    address === REPORTS_PATH && typeof options?.body === 'string' ? [JSON.parse(options.body) as unknown] : [],
  );
}

/** Answers in the place of a site that nobody gave the list of the world: it knows only the cities that are ready. */
export function serveNoList(...cities: readonly CityFiles[]): Site {
  const ready = { ...(siteFiles(...cities)['/cities/index.json'] as object), world: null };

  return serve(...cities).mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: () => Promise.resolve(ready),
  } as Response);
}

/** Leaves the app without a connection. */
export function serveNothing(): Site {
  return jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('There is no connection.'));
}

/** Leaves the app waiting for ever. */
export function serveNever(): Site {
  return jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => undefined));
}
