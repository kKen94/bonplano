/** Reads what the browser keeps for the site under a name, or null. */
export function readStorage(name: string): string | null {
  try {
    return window.localStorage.getItem(name);
  } catch {
    // Somebody told the browser to keep nothing.
    return null;
  }
}

/** @returns true when it will be there the next time that the site opens: a browser can keep nothing, or have no room. */
export function writeStorage(name: string, text: string): boolean {
  try {
    window.localStorage.setItem(name, text);

    return true;
  } catch {
    return false;
  }
}
