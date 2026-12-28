import type { StopDetailsProps } from './stop-details-props.model';

export type StopActionsProps = Pick<StopDetailsProps, 'use' | 'date' | 'id' | 'name'>;
