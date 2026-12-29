import type { Mention } from '../models/mention.model.ts';
import { publisherOf } from './publisher.helper.ts';

/** Ten pages of one guide on a place are one voice: they are put together, the newest one first. */
export function byVoice(mentions: readonly Mention[]): readonly (readonly [Mention, ...Mention[]])[] {
  const groups = Map.groupBy(mentions, ({ article, place }) => `${place} ${publisherOf(article.url)}`);

  return Array.from(groups.values(), group => {
    return group.sort((one, other) => ((one.article.date ?? '') < (other.article.date ?? '') ? 1 : -1)) as [Mention];
  });
}
