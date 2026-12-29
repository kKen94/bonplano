import { AI_LIMITS, SPEND_QUESTION, SURE, USES_WITH_A_BILL } from '../constants/judging.ts';
import type { Ai, AiQuestion } from '../models/ai.model.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { NotedSpend } from '../models/evidence.model.ts';
import type { Judged, JudgedMention } from '../models/judged.model.ts';
import type { WrittenAmount } from '../models/written-amount.model.ts';
import { stateOf } from './ai-state.helper.ts';
import { amountsIn } from './amounts.helper.ts';
import { inLanes } from './in-lanes.helper.ts';

/**
 * Asks an AI what one spends in each place, where the page that has an opinion of it writes some amounts near its name.
 * It chooses one of them, or none: it cannot say an amount that is not there.
 *
 * @param today what a page with no date is dated, as somebody does who notes it by hand.
 */
export async function askSpends(
  ai: Ai,
  judged: readonly JudgedMention[],
  city: Pick<CityFacts, 'currency' | 'language' | 'name'>,
  today: string,
): Promise<Judged> {
  const priced = await inLanes(judged, AI_LIMITS.lanes, async one => {
    const { article, text } = one.mention;
    const amounts = USES_WITH_A_BILL.includes(one.use) ? amountsIn(text, city.currency, city.language) : [];

    if (amounts.length === 0) {
      return one;
    }

    const answers = await ai.choose(stateOf(one.mention, city.name), questionOn(amounts, city.currency));

    if (answers === null) {
      return null;
    }

    const amount = amounts.find(written => (answers[nameOf(written)] ?? 0) >= SURE.amount);

    return amount === undefined ? one : { ...one, spend: spendOf(amount, article.url, article.date ?? today) };
  });

  return { mentions: priced.filter(one => one !== null), left: priced.filter(one => one === null).length };
}

function questionOn(amounts: readonly WrittenAmount[], currency: string): AiQuestion {
  const inWords = new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    currencyDisplay: 'name',
    minimumFractionDigits: 0,
  });
  const written = amounts.map(one => [nameOf(one), inWords.format(one.amount)] as const);

  return {
    instructions: SPEND_QUESTION.instructions,
    criteria: { ...Object.fromEntries(written), ...SPEND_QUESTION.none },
  };
}

/** What an amount is called among the answers: "amount_12_5". */
function nameOf({ amount }: WrittenAmount): string {
  return `amount_${amount}`.replace('.', '_');
}

/** Of "from 25 to 30" it is what is in the middle. */
function spendOf({ amount, upTo }: WrittenAmount, url: string, date: string): NotedSpend {
  return upTo === null
    ? { amount, url, date }
    : { amount: (amount + upTo) / 2, of: `from ${amount} to ${upTo}`, url, date };
}
