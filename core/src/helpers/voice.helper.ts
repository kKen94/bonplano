import { GENERIC_PRAISE } from '../constants.ts';
import type { Voice } from '../models/voice.model.ts';
import { freshness } from './evidence.helper.ts';

/**
 * Tells how much a voice counts: more when it is recent, and when it says what is good.
 *
 * @param voice a voice for a place, or against it.
 * @param today the day of the question, as "2026-12-25".
 * @returns a number from 0 to 1.
 */
export function voiceWeight(voice: Voice, today: string): number {
  const isGenericPraise = voice.opinion === 'for' && voice.praises.length === 0;

  return freshness(voice.date, today) * (isGenericPraise ? GENERIC_PRAISE : 1);
}

/**
 * Keeps the voices that judge, and hears each site and each person once: ten pages of one guide are one opinion.
 *
 * @param voices everything that was read about a place.
 * @param today the day of the question, as "2026-12-25".
 * @returns of each site and person the voice that counts most, from the strongest to the weakest.
 */
export function independentVoices(voices: readonly Voice[], today: string): Voice[] {
  const publishers = new Set<string>();
  const authors = new Set<string | null>();
  const heard: Voice[] = [];

  for (const voice of strongestFirst(voices, today)) {
    const { publisher, author, opinion } = voice;

    if (opinion === 'neutral' || publishers.has(publisher) || authors.has(author)) {
      continue;
    }

    heard.push(voice);
    publishers.add(publisher);

    // Two pages that nobody signs are not by the same person.
    if (author !== null) {
      authors.add(author);
    }
  }

  return heard;
}

/** Voices that count the same go by address, so that the order they were read in never changes the answer. */
function strongestFirst(voices: readonly Voice[], today: string): Voice[] {
  return [...voices].sort((a, b) => voiceWeight(b, today) - voiceWeight(a, today) || (a.url < b.url ? -1 : 1));
}
