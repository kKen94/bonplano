import { neverChanges } from '@/helpers/never-changes.helper';
import type { Followed } from '@/models/followed.model';
import type { Loading } from '@/models/loading.model';

/** What is still on its way. */
export const ON_ITS_WAY: Loading<never> = { status: 'loading' };

/** What nobody has asked for yet, because it takes something else to know what to ask. */
export const NOT_ASKED: Followed<Loading<never>> = { read: () => ON_ITS_WAY, follow: neverChanges };

/** For how long what has been loaded is good, in milliseconds: half a day, because the files change every night. */
export const KEPT_FOR = 43_200_000;
