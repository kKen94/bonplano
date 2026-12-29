import type { Guide } from '../models/guide.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { Mention } from '../models/mention.model.ts';
import { publisherOf } from './publisher.helper.ts';
import { useOnMap } from './use-on-map.helper.ts';

/**
 * Parts what nobody has to be asked about: a guide for visitors says how well known a place is, whatever it writes of it.
 *
 * @param map the places that the pages name: a guide can be for visitors on what to see, and not on where to eat.
 */
export function partByFame(
  mentions: readonly Mention[],
  guides: readonly Guide[],
  map: ReadonlyMap<string, MapPlace>,
): { readonly known: readonly Mention[]; readonly toAsk: readonly Mention[] } {
  const forVisitors = new Map(guides.map(guide => [guide.site, guide.forVisitors]));
  const isFame = ({ article, place }: Mention): boolean => {
    const subject = useOnMap(map.get(place)) === 'visit' ? 'visit' : 'food';

    return forVisitors.get(publisherOf(article.url))?.includes(subject) ?? false;
  };

  return { known: mentions.filter(isFame), toAsk: mentions.filter(mention => !isFame(mention)) };
}
