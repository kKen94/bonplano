import { DAYS_CLOSED } from 'core';
import { type ReactElement, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Action } from '@/components/action';
import { Answer } from '@/components/answer';
import { SwapsOf } from '@/components/swaps-of';
import { useClosure } from '@/hooks/use-closure';
import type { StopActionsProps } from '@/models/stop-actions-props.model';
import { styles } from '@/styles/stop-details.styles';

/** What somebody can do about a stop: put something else in its place, and say that they found it closed. */
export function StopActions({ use, date, id, name }: StopActionsProps): ReactElement {
  const { t } = useTranslation();
  const [changing, setChanging] = useState(false);
  const closure = useClosure(use, date, id);
  const { swap } = use;
  const takeBack = closure?.takeBack ?? null;

  return (
    <>
      <View style={styles.actions}>
        {swap === null ? null : (
          <View style={styles.action}>
            <Action
              look="main"
              narrow
              icon="swap"
              label={t('stop.change')}
              open={changing}
              onPress={() => {
                setChanging(!changing);
              }}
            />
          </View>
        )}
        {closure === null || (closure.isSaid && takeBack === null) ? null : (
          <View style={styles.action}>
            <Action
              look="second"
              narrow
              icon={takeBack === null ? 'door' : 'undo'}
              label={t(takeBack === null ? 'stop.wasClosed' : 'stop.wasNotClosed')}
              onPress={() => {
                (takeBack ?? closure.say)();
                setChanging(takeBack === null);
              }}
            />
          </View>
        )}
      </View>
      <Answer text={closure?.isSaid ? t('stop.closedThanks', { days: DAYS_CLOSED }) : null} />
      {changing && swap !== null ? <SwapsOf use={use} swap={swap} date={date} id={id} name={name} /> : null}
    </>
  );
}
