import { AI_LIMITS, SURE } from '../constants/judging.ts';
import type { Ai, Judgement } from '../models/ai.model.ts';
import type { Judged, JudgedMention } from '../models/judged.model.ts';
import type { Mention } from '../models/mention.model.ts';
import { stateOf } from './ai-state.helper.ts';
import { byVoice } from './by-voice.helper.ts';
import { inLanes } from './in-lanes.helper.ts';

/**
 * Asks an AI what the guides say of the places that they name. Ten pages of one guide are one opinion: of each place and
 * guide the newest page is asked first, and a few others only until one tells. A place that a guide only names, without
 * speaking of it on any page, is not asked about.
 *
 * @param city its name, so that a place of another town with the same name is not taken for this one.
 */
export async function judgeMentions(ai: Ai, mentions: readonly Mention[], city: string): Promise<Judged> {
  const voices = byVoice(mentions)
    .filter(pages => pages.some(({ isAbout }) => isAbout))
    .map(pages => [...pages].sort((one, other) => Number(other.isAbout) - Number(one.isAbout)))
    .map(pages => pages.slice(0, AI_LIMITS.pages));
  const judged = await inLanes(voices, AI_LIMITS.lanes, pages => judgeVoice(ai, pages, city));

  return {
    mentions: judged.flatMap(one => (one === 'left' || one === null ? [] : [one])),
    left: judged.filter(one => one === 'left').length,
  };
}

/** The first page that says whether it is worth going. Null when none does. */
async function judgeVoice(ai: Ai, pages: readonly Mention[], city: string): Promise<JudgedMention | 'left' | null> {
  for (const mention of pages) {
    const state = stateOf(mention, city);
    const small = await ai.judge('small', state);
    const isWorthAsking = small !== null && Math.max(praiseIn(small), criticismIn(small)) >= SURE.enoughToAsk;
    const answer = isWorthAsking ? await ai.judge('large', state) : small;

    if (answer === null) {
      return 'left';
    }

    const opinion = praiseIn(answer) >= SURE.enough ? 'for' : criticismIn(answer) >= SURE.enough ? 'against' : null;

    if (opinion !== null) {
      return { mention, opinion, use: likeliest(answer.use) };
    }
  }

  return null;
}

/** What a place says of itself, or what its customers say, is not the opinion of a guide. */
function praiseIn({
  stance: { recommends = 0 },
  whose: { customers = 0, place_itself: itself = 0 },
}: Judgement): number {
  return recommends * (1 - customers - itself);
}

function criticismIn({ stance: { advises_against: against = 0 } }: Judgement): number {
  return against;
}

function likeliest(use: Judgement['use']): keyof Judgement['use'] {
  const [[name] = ['unknown']] = Object.entries(use).sort(([, one], [, other]) => other - one);

  return name as keyof Judgement['use'];
}
