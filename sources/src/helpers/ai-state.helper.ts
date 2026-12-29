import type { AiState } from '../models/ai.model.ts';
import type { Mention } from '../models/mention.model.ts';
import { publisherOf } from './publisher.helper.ts';

/**
 * What the AI is told of a place that a page names.
 *
 * @param city its name, so that a place of another town with the same name is not taken for this one.
 */
export function stateOf({ article: { author, date, title, url }, name, text }: Mention, city: string): AiState {
  return { place: name, city, site: publisherOf(url), title, published: date, writer: author, text };
}
