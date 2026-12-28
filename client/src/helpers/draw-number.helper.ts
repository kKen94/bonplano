import { getRandomBytes } from 'expo-crypto';

/**
 * Draws by lot the number of a report, written as a UUID. `randomUUID` would do it alone, but a browser has it only at
 * an address with https: whoever tries the site from another machine of their network could not report anything.
 */
export function drawNumber(): string {
  const digits = Array.from(getRandomBytes(16), byte => byte.toString(16).padStart(2, '0')).join('');

  return digits.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}
