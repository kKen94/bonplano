import type { Href } from 'expo-router';
import type { PLAN_PARAMS } from '@/constants/question';
import { writeDraft } from '@/helpers/question-address.helper';
import type { Draft } from '@/models/question.model';

/**
 * The address of a page that is about a question: the form that asks it, its proposals, or one of them.
 *
 * @param pathname the page.
 * @param draft what somebody asks.
 * @param plan for the page of a proposal: which one, which day of it, and what they changed in it.
 */
export function pageLink(
  pathname: '/' | '/plans' | '/plan',
  draft: Draft,
  plan: Partial<Record<(typeof PLAN_PARAMS)[number], string>> = {},
): Href {
  return { pathname, params: { ...writeDraft(draft), ...plan } };
}
