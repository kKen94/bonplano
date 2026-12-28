import { useRouter } from 'expo-router';
import { readDraft, writeDraft } from '@/helpers/question-address.helper';
import { useParams } from '@/hooks/use-params';
import type { Draft } from '@/models/question.model';

/**
 * What somebody asks. It is kept in the address of the page and nowhere else: loading it again, going back to it and
 * sending it to a friend give the same question.
 *
 * @returns the draft, and what to call to change something in it.
 */
export function useDraft(): readonly [Draft, (changes: Partial<Draft>) => void] {
  const router = useRouter();
  const draft = readDraft(useParams());

  return [
    draft,
    changes => {
      router.setParams(writeDraft({ ...draft, ...changes }));
    },
  ];
}
