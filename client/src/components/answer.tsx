import type { ReactElement } from 'react';
import { View } from 'react-native';
import { Caution } from '@/components/caution';
import type { AnswerProps } from '@/models/answer-props.model';

/**
 * What the app answers to what somebody has just done. Its place is always on the page, even when it is empty: a screen
 * reader follows only what was already there.
 */
export function Answer({ text }: AnswerProps): ReactElement {
  return <View aria-live="polite">{text === null ? null : <Caution text={text} />}</View>;
}
