import type { CityFiles } from 'core';
import { siteFiles } from './city.fixture';

type Site = jest.SpiedFunction<typeof fetch>;

/** Answers in the place of the site, with the files of some cities. */
export function serve(...cities: readonly CityFiles[]): Site {
  const files = siteFiles(...cities);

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

/** Leaves the app without a connection. */
export function serveNothing(): Site {
  return jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('There is no connection.'));
}

/** Leaves the app waiting for ever. */
export function serveNever(): Site {
  return jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => undefined));
}
