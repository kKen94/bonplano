import Storage from 'expo-sqlite/kv-store';

/** Reads what the phone keeps for the app under a name, or null. On the web it is storage.helper.web.ts. */
export function readStorage(name: string): string | null {
  return Storage.getItemSync(name);
}

/** @returns true when it will be there the next time that the app opens. */
export function writeStorage(name: string, text: string): boolean {
  Storage.setItemSync(name, text);

  return true;
}
