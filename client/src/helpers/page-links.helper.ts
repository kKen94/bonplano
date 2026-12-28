import type { Href } from 'expo-router';
import type { PLAN_PARAMS } from '@/constants/question';
import { writeDraft } from '@/helpers/question-address.helper';
import type { Draft } from '@/models/question.model';

/**
 * The address of a page that has a question in it: the form that asks it, its proposals, one of them, or the page to
 * report a hidden gem, that gives it back.
 *
 * @param pathname the page.
 * @param draft what somebody asks.
 * @param plan for the page of a proposal: which one, which day of it, and what they changed in it.
 */
export function pageLink(
  pathname: '/' | '/plans' | '/plan' | '/report',
  draft: Draft,
  plan: Partial<Record<(typeof PLAN_PARAMS)[number], string>> = {},
): Href {
  return { pathname, params: { ...writeDraft(draft), ...plan } };
}
