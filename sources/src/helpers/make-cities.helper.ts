import type { Reader } from '../models/reader.model.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';
import { makeCity } from './make-city.helper.ts';
import { readyFolders } from './ready-folders.helper.ts';

/**
 * Makes the files of some cities, one after the other: what goes wrong in one does not stop the others.
 *
 * @param data where the folders of the cities are.
 * @param names the folders to make. When there is none, all the ones that are ready.
 * @param reader whatever reads from the network.
 * @param reports what people report, of every city.
 * @param now the time it is.
 * @param tell whatever writes what happened, one city at a time.
 * @returns whether all of them were made, and nobody has to look at anything before tomorrow.
 */
export async function makeCities(
  { data, names }: { readonly data: URL; readonly names: readonly string[] },
  reader: Reader,
  reports: readonly ReceivedReport[],
  now: Date,
  tell: (text: string) => void,
): Promise<boolean> {
  let isAllRight = true;

  for (const name of names.length > 0 ? names : readyFolders(data)) {
    const made = await makeCity(new URL(`${name}/`, data), reader, reports, now).catch((error: unknown) => ({
      isAllRight: false,
      text: `## ${name} was not made\n\n${String(error)}\n\n`,
    }));

    isAllRight &&= made.isAllRight;
    tell(made.text);
  }

  return isAllRight;
}
