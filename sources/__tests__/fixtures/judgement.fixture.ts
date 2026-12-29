import type { Ai, Judgement } from '../../src/models/ai.model.ts';
import type { Article } from '../../src/models/article.model.ts';
import type { JudgedMention } from '../../src/models/judged.model.ts';
import type { Mention } from '../../src/models/mention.model.ts';
import { TODAY, pageOf } from './city.fixture.ts';

/** What an AI answers when it is sure that a page recommends a place for a meal. */
export function judgement(changes: Partial<Judgement> = {}): Judgement {
  return { stance: { recommends: 0.9 }, whose: { writer: 0.95 }, use: { meal: 0.8, drinks: 0.1 }, ...changes };
}

/** An AI that says that every place is worth a meal, and that no amount is what one spends there. */
export function aiWith(changes: Partial<Ai> = {}): Ai {
  return { judge: () => Promise.resolve(judgement()), choose: () => Promise.resolve({}), ...changes };
}

/** A page that recommends the place "n1" for a meal. */
export function judged(changes: Partial<JudgedMention> = {}): JudgedMention {
  return { mention: mention(), opinion: 'for', use: 'meal', ...changes };
}

/** A page that speaks of the place "n1". */
export function mention(article: Partial<Omit<Article, 'text'>> = {}, changes: Partial<Mention> = {}): Mention {
  return {
    place: 'n1',
    name: 'Da Vito',
    article: { url: pageOf('a-guide'), title: 'Where to eat', date: TODAY, author: null, ...article },
    text: 'At Da Vito the tagliatelle are good.',
    isAbout: true,
    ...changes,
  };
}
