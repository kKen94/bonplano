import { renderRouter } from 'expo-router/testing-library';
import { NOW } from './city.fixture';

/** Sets the clock of the phone. It goes on from there, and a test can make it jump ahead. */
export function setTheClock(moment: number = NOW): void {
  jest.useFakeTimers({ now: moment, advanceTimers: true });
}

/**
 * Opens the app at an address, on that Wednesday in January. Who calls it says first what the site answers.
 *
 * @returns what to call to know the address of the page that is open.
 */
export async function openApp(address = '/', moment: number = NOW): Promise<() => URL> {
  setTheClock(moment);
  const app = await renderRouter('src/app', { initialUrl: address });

  return () => new URL(app.getPathnameWithParams(), 'https://app.example');
}
