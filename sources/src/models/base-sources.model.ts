import type { RemoteFile } from './remote-file.model.ts';

/** What the base is made from, each with the day it was made. */
export interface BaseSources {
  readonly map: { readonly file: RemoteFile; readonly date: string };
  readonly overture: { readonly files: readonly RemoteFile[]; readonly date: string };
}
